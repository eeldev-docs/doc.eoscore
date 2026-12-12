# Easy Anti-Cheat Integration

:::warning
Requires EOSCore 2.2.0 and later. Listen server protection requires EOSCore 2.2.1 and later.
:::

With **Enable Anti-Cheat Integration**, EOSCore runs Easy Anti-Cheat (EAC) over the normal game connection. You don't need to call the Anti-Cheat nodes yourself: the server registers every client, the EAC messages are sent over reliable RPCs, and clients that EAC removes or that never register are kicked.

To build the protection yourself with the Anti-Cheat nodes instead, see [Anti-Cheat](../interfaces/anti-cheat.md). Don't use both at the same time.

## Requirements
- A client build protected with EAC and started through the EAC bootstrapper. Without it the client cannot start an EAC session, see the [EOS Anti-Cheat documentation](https://dev.epicgames.com/docs/game-services/anti-cheat).
- The client is logged in with a Product User ID (Connect login) **before** it connects to the server. The server tells the client to start its EAC session as soon as the player controller has replicated, and does not try again later.
- The server uses the EOSCore Online Subsystem with an EOS configuration, so the Anti-Cheat Server interface is available.
- The player's UniqueNetId on the server is an EOSCore id. The server compares it with the Product User ID the client reports.

## Settings
Turn the integration on in **Project Settings > Game > EOSCore Plugin > Anti-Cheat**. The client and the server need the same settings.

![Anti-Cheat settings](../../../static/img/eac_integration_settings.png)

| Setting | Default | Description |
|---|---|---|
| **Enable Anti-Cheat Integration** | Off | Turns the integration on |
| **Anti-Cheat Registration Timeout Seconds** | `60` | Seconds a connected client has to start its EAC session and register. `10` to `120`. Also passed to EAC as the register timeout |
| **Kick Clients Without Anti-Cheat** | On | Kicks clients that have not registered when the timeout ends, and clients whose Product User ID does not match their connection. Turn it off to only log these clients |
| **Use Peer To Peer Anti-Cheat On Listen Server** | On | Protects the host of a listen server too, see [Listen servers](#listen-servers). Turn it off to run listen servers in client-server mode, where the host is not protected |
| **Anti-Cheat Server Name** | Empty | Server name reported to EAC. Empty uses the project name |

## How it works
1. When a remote player logs in (**PostLogin**), the server adds a **EOSCore Anti Cheat Component** (`UEOSCoreAntiCheatComponent`) to the player controller, unless the player controller already has one. The component replicates to the owning client.
2. The server tells the client which mode to use (`ClientBeginAntiCheat`). The client then starts the EAC client session (`EOS_AntiCheatClient_BeginSession`) for the local player and sends its Product User ID and platform to the server.
3. The server checks that the Product User ID matches the player's UniqueNetId. It starts the EAC server session for the first client (`EOS_AntiCheatServer_BeginSession`) and registers the client as a protected client (`EOS_AntiCheatServer_RegisterClient`).
4. EAC messages between client and server are relayed over reliable RPCs.
5. When EAC asks the server to remove a player, the server calls **On Client Removed** and kicks the player with the reason `Easy Anti-Cheat: <details>`.
6. When a player leaves, the client is unregistered. When the world ends, the server session ends.

If the client has not registered when **Anti-Cheat Registration Timeout Seconds** ends, the server kicks it with `Easy Anti-Cheat registration timed out` (when **Kick Clients Without Anti-Cheat** is on).

## Listen servers
:::info
Requires EOSCore 2.2.1 and later. The client and the server must run the same EOSCore version.
:::

With **Use Peer To Peer Anti-Cheat On Listen Server** (on by default), the host of a listen server is protected too. The host and its clients run EAC in peer-to-peer mode and register each other as peers, so the host and every client protect each other. The server tells each client to use peer-to-peer mode and which player is the host.

- A client that EAC removes is kicked, as on a dedicated server.
- When EAC removes the host, the clients get **On Host Removed** and return to the main menu.
- When EAC reports that the local player cannot play online, **On Local Player Removed** is called on that player.

Dedicated servers still use client-server mode, and are the only way to get a server that a player cannot tamper with.

If you turn the setting off, the host of a listen server is not protected and only the remote clients are.

## Blueprint events

### Client: On Integrity Violated
The component calls **On Integrity Violated** on the client when EAC reports that the game is not protected, for example when the game was not started through the bootstrapper or a file was changed. **Violation Type** is the `EOS_EAntiCheatClientViolationType` value and **Violation Message** the text from EAC. Use it to tell the player what is wrong.

The server adds the component at runtime, so bind the event in your **PlayerController** Blueprint: add the **EOSCore Anti Cheat Component** to the PlayerController yourself (the server then uses it instead of adding a new one), select it and add the **On Integrity Violated** event.

![On Integrity Violated](../../../static/img/eac_integrity_violated.png)

**Is Registered With Anti Cheat** on the component returns true once the server has registered the client. On the server it is true for a registered client, on the client it is true after the server has accepted the registration.

### Server: On Client Removed
The **EOSCore Anti Cheat Subsystem** (`UEOSCoreAntiCheatSubsystem`) is a world subsystem. It only exists when **Enable Anti-Cheat Integration** is on. Its **On Client Removed** event is called on the server when EAC removes a player, before the player is kicked:

| Parameter | Description |
|---|---|
| **Player Controller** | The player that is removed |
| **Reason Code** | The `EOS_EAntiCheatCommonClientActionReason` value |
| **Reason Details** | Text from EAC, also used as the kick reason |

Bind it in your **GameMode**, for example to log the player or report a sanction:

![On Client Removed](../../../static/img/eac_client_removed.png)

### On Host Removed and On Local Player Removed
The **EOSCore Anti Cheat Subsystem** also has **On Host Removed**, called on a client when EAC removes the host of a listen server, and **On Local Player Removed**, called when EAC reports that the local player cannot play online. By default the client returns to the main menu after **On Host Removed**; bind the event to show the reason first.

#### Log why the listen-server host was removed

1. In your **PlayerController** Event Graph, connect **Event BeginPlay** to a **Branch** with **Is Local Controller** as its condition. This registers the listener on the local player's controller.
2. On **True**, use **Get EOSCore Anti Cheat Subsystem** as the input to **Is Valid**. The subsystem exists when **Enable Anti-Cheat Integration** is enabled.
3. Connect **Is Valid** to **Bind Event to On Host Removed** and use the same subsystem as **Target**. Drag from the red **Event** pin and add a custom event. Its parameters are **Reason Code** and **Reason Details**.
4. Connect the event's execution pin to **Print String** and **Reason Details** to **In String**. During development, the reason appears in the Output Log even after EOSCore returns the client to the main menu. To display it on the next screen, store the reason on your Game Instance in this callback.

![The local PlayerController binds On Host Removed and prints Reason Details when the event fires.](../../../static/img/eac_host_removed.png)

#### Tell the local player why they cannot play online

Bind **On Local Player Removed** the same way as **On Host Removed** above, with **Bind Event to On Local Player Removed** on the subsystem. The event has the same **Reason Code** and **Reason Details** parameters. It is called in peer-to-peer mode, so on listen servers. EOSCore only logs it and does not leave the game, so show **Reason Details** to the player and leave the session yourself.

**On Client Removed** is not called for players kicked because of the registration timeout or a Product User ID mismatch. Those are logged as `EOSCore AntiCheat: removing player`.

## Limits
- Client-server mode on dedicated servers, and peer-to-peer mode on listen servers. Other peer-to-peer games need the Anti-Cheat nodes, see [Anti-Cheat](../interfaces/anti-cheat.md#peer-to-peer-mode).
- The server session starts with gameplay data off.
- One protected local player per client. The client session uses the local player that owns the player controller.
- Clients are registered without a required system config. Use the Anti-Cheat nodes if you need **Required System Config**.
