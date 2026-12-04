# Project Settings Reference

EOSCore is configured in **Project Settings > Game > EOSCore Plugin**. The settings are saved in `Config/DefaultEngine.ini` under the section `[/Script/OnlineSubsystemEOSCore.EOSCoreSettings]`.

## EOS Configurations
You can add several configurations, for example one for the client and one for a dedicated server. The plugin picks one when it starts:

1. The configuration named by the `-EOSConfig=` command line argument, if it exists.
2. Otherwise the configuration named by **Default Configuration Name**.

If no configuration matches, the plugin does not initialize and the log shows `GetEOSConfig(): Did not find any EOS Configuration`.

| Setting | Description |
|---|---|
| **Config Name** | Name used by Default Configuration Name and `-EOSConfig=` |
| **Product Id** | From the Developer Portal, Product Settings |
| **Sandbox Id** | From the Developer Portal. Overridden by `-epicsandboxid=` |
| **Deployment Id** | From the Developer Portal. Overridden by `-epicdeploymentid=` |
| **Client Id** | Client created in [Client & Policy Settings](./getting_started/setup_client_policy.md). Client ids start with `xyz` |
| **Client Secret** | Secret of that client |
| **Encryption Key** | Exactly 64 hexadecimal characters (a 256 bit key). Used to encrypt Player Data Storage files. The default value `1111…` is only a placeholder, generate your own key before you ship |
| **Enable RTC** | Enables the RTC (voice) interfaces. Turn it off if you don't use EOS voice. [Voice Chat (IVoiceChat)](./multiplayer/voice-chat/voice-chat_ivoicechat.md) and party voice rooms need it |
| **Use Launcher Deployment** | Uses the sandbox and deployment the Epic Games Launcher passes on the command line (`-epicsandboxid`, `-epicdeploymentid`) instead of the ids above. Players started from Steam or a standalone build keep using the ids above |

:::warning
The Client Secret is stored in DefaultEngine.ini and ships with your game. Use a client policy that only allows what the game client needs, and a separate configuration with its own client for servers.
:::

## General Settings

| Setting | ini key | Description |
|---|---|---|
| **Default Configuration Name** | `DefaultConfigurationName` | Configuration used when `-EOSConfig=` is not set. Default `DefaultConfig` |
| **Tick Budget In Milliseconds** | `TickBudgetInMilliseconds` | Time budget for EOS work per tick. `0` means no limit |
| **Scope Flags** | `ScopeFlags` | Epic Account permissions requested by the **Login** node. Must match the permissions of your application in the Developer Portal, see [Scope Consent](./getting_started/setup_client_policy.md#scope-consent) |
| **iOS Client Id** | `IOSClientId` | Client Id used for the iOS login redirect, see [iOS Setup](./mobile/ios-setup.md) |
| **Android Client Id** | `AndroidClientId` | Client Id used for the Android login redirect, see [Android Setup](./mobile/android-setup.md) |
| **Disable EOS Overlay** | `bDisableEOSOverlay` | Disables the EOS overlay. Same as the `-DisableEOSOverlay` command line argument |

## Platform

| Setting | ini key | Default | Description |
|---|---|---|---|
| **SDK Log Level** | `SDKLogLevel` | `Warning` | Log level of the EOS SDK's own messages: `Off`, `Fatal`, `Error`, `Warning`, `Info`, `Verbose` or `VeryVerbose`. Raise it to `Verbose` when you debug an EOS problem |
| **Enable SDK Logging In Shipping** | `bEnableSDKLoggingInShipping` | `false` | Logs EOS SDK messages in Shipping builds too, at SDK Log Level. The `-EOSSDKLogging` command line argument does the same. Other builds always log SDK messages |
| **Task Network Timeout Seconds** | `TaskNetworkTimeoutSeconds` | `10` | How long EOS retries a network task (for example a login while offline) before it fails with `EOS_TimedOut`. At least `1` |
| **Override Cache Dir** | `OverrideCacheDir` | Empty | Folder the EOS SDK uses for its cache. Empty uses the default folder of the platform. Android always uses the app's internal files folder |
| **Server Mode** | `ServerMode` | `Client` | When the EOS platform is created as a server. **Client**: always a client. **Automatic**: dedicated servers are servers, everything else is a client. **Server**: always a server. A server platform has no local users, so the overlay and presence are not available. Use **Automatic** only if your dedicated server does not log in with a DeviceId |
| **Disable Social Overlay** | `bDisableSocialOverlay` | `false` | Skips the social overlay but keeps the overlay used by in-app purchases |
| **Enable Overlay D3D9**, **D3D10**, **OpenGL** | `bEnableOverlayD3D9`, `bEnableOverlayD3D10`, `bEnableOverlayOpenGL` | `false` | Enables the overlay for games that render with these APIs (Windows) |
| **Enable Overlay Debug Logging** | `bEnableOverlayDebugLogging` | `false` | Writes extra overlay logs |

## Login

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Fallback To Account Portal On Persistent Auth Failure** | `bFallbackToAccountPortalOnPersistentAuthFailure` | `false` | A failed Persistent Auth login always deletes the stored token. With this setting the plugin then starts an Account Portal login instead of reporting the failure. See [Persistent Auth](./getting_started/auth/auth_persistent.md) |

## Mobile

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Track Network Status** | `bTrackNetworkStatus` | `true` | On Android and iOS, checks the network connection every 2 seconds and reports it to EOS with `EOS_Platform_SetNetworkStatus`, so EOS knows when the device is offline. Other platforms always report online |
| **iOS Account Portal Redirect URL** | `IOSAccountPortalRedirectURL` | Empty | iOS Universal Link for the Account Portal login, for example `https://mygame.com/auth/<client_id>`. Empty uses the default deeplinks. Used when the Login call does not set its own redirect URL |
| **Android Account Portal Redirect URL** | `AndroidAccountPortalRedirectURL` | Empty | Android App Link for the Account Portal login. Same rules as the iOS setting |

## Title Storage

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Title Storage Query Tags** | `TitleStorageQueryTags` | Empty | Tags the Online Subsystem [Title File](./interfaces/title-file.md) interface lists files with. EOS needs at least one tag, so **EnumerateFiles** fails while this list is empty |

## Anti-Cheat
See [Easy Anti-Cheat Integration](./multiplayer/easy-anti-cheat.md).

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Enable Anti-Cheat Integration** | `bEnableAntiCheatIntegration` | `false` | Runs Easy Anti-Cheat over the game connection. The server registers each client, relays the EAC messages and kicks clients that fail. Needs an EAC protected client build |
| **Anti-Cheat Registration Timeout Seconds** | `AntiCheatRegistrationTimeoutSeconds` | `60` | Seconds a connected client has to start its EAC session and register before the server kicks it. `10` to `120` |
| **Kick Clients Without Anti-Cheat** | `bKickClientsWithoutAntiCheat` | `true` | Kicks clients that do not register in time, or whose Product User Id does not match their connection |
| **Use Peer To Peer Anti-Cheat On Listen Server** | `bUsePeerToPeerAntiCheatOnListenServer` | `true` | Protects the host of a listen server with peer-to-peer EAC. Off keeps client-server mode, where the host is not protected |
| **Anti-Cheat Server Name** | `AntiCheatServerName` | Empty | Server name reported to EAC. Empty uses the project name |

## Voice Chat and Party

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Register Voice Chat Modular Feature** | `bRegisterVoiceChatModularFeature` | `true` | Registers the EOSCore voice chat as the engine voice chat, so `IVoiceChat::Get()` returns it. It is always available as the `EOSCORE` modular feature. See [Voice Chat (IVoiceChat)](./multiplayer/voice-chat/voice-chat_ivoicechat.md) |
| **Enable Party Presence** | `bEnablePartyPresence` | `true` | Creates and joins party lobbies with presence, so the party shows in EOS presence (and in Steam with the Steam Integrated Platform). When another lobby already has presence, the party lobby is created without it. See [Parties](./multiplayer/party.md) |
| **Enable Party Voice Chat** | `bEnablePartyVoiceChat` | `true` | Gives party lobbies an RTC voice room when the party configuration has `bChatEnabled` |

## Steam Integrated Platform
Registers Steam as an [Integrated Platform](./interfaces/integrated-platform.md) when the EOS platform is created (Windows, Linux and Mac). EOS then mirrors presence and sessions to Steam and follows the Steam login state.

| Setting | ini key | Description |
|---|---|---|
| **Enable Steam Integrated Platform** | `bEnableSteamIntegratedPlatform` | Turns the integration on. Default `false` |
| **Steam Major Version** | `SteamMajorVersion` | Major version of the Steamworks SDK the game is built with. Default `1` |
| **Steam Minor Version** | `SteamMinorVersion` | Minor version of the Steamworks SDK, for example `64` for UE 5.8 (Steamworks 1.64). `0` is allowed |
| **Steam Disable Presence Mirroring** | `bSteamDisablePresenceMirroring` | Stops EOS from copying presence to Steam |
| **Steam Disable SDK Managed Sessions** | `bSteamDisableSDKManagedSessions` | Stops EOS from creating Steam sessions for EOS sessions and lobbies |
| **Steam Prefer Integrated Identity** | `bSteamPreferIntegratedIdentity` | Shows Steam names instead of Epic names where both exist |
| **Steam Library Managed By Application** | `bSteamLibraryManagedByApplication` | Default `true`: the game (for example the Steam Online Subsystem) initializes Steam before EOSCore creates the platform. Turn it off to let the EOS SDK load and initialize Steam itself |
| **Steam Override Library Path** | `SteamOverrideLibraryPath` | Only when the SDK manages Steam: full path to the `steam_api` library the EOS SDK loads |
| **Steam Api Interface Versions** | `SteamApiInterfaceVersions` | Only when the SDK manages Steam (Steamworks 1.58 and later): the interface versions from `pszInternalCheckInterfaceVersions` in `steam_api.h`, one per entry, for example `SteamUtils010` |

## PIE Login

Signs in each Play In Editor client with its own EOS Dev Auth credential, so you can test several players without signing in by hand. Editor only.

Set these in **Project Settings > EOSCore > PIE**:

| Setting | Default | Description |
|---|---|---|
| **Auto Login PIE Clients** | Off | Turns the automatic login on |
| **PIE Dev Auth Accounts** | Empty | One entry per client. **PIE Client Index** is the client, **Dev Auth Host** is the host and port of the EOS Dev Auth Tool (`localhost:6546`), and **Credential Name** is the name of the credential in that tool |

The log shows `PIE world initialized, PIE instance N` for each client. Use that number in **PIE Client Index** if a client gets the wrong account.

## Packaging

| Setting | ini key | Default | Description |
|---|---|---|---|
| **Treat Packaging Issues As Errors** | `bTreatPackagingIssuesAsErrors` | `false` | Stops the cook when the EOSCore packaging check finds a problem, instead of only logging warnings |

## ini-only Settings
This key is not shown in Project Settings. Add it to the same section in DefaultEngine.ini.

```ini
[/Script/OnlineSubsystemEOSCore.EOSCoreSettings]
; Set to false to disable the EOSCore Online Subsystem
bEnabled=true
```

| ini key | Default | Description |
|---|---|---|
| `bEnabled` | `true` | Enables the EOSCore Online Subsystem. The older sections `[/Script/EOSCore.EOSCoreSettings]` and `[EOSCore]` are still read if this key is missing |

## Related Settings in Other Sections

| Section | Key | Description |
|---|---|---|
| `[OnlineSubsystem]` | `DefaultPlatformService=EOSCore` | Makes EOSCore the default Online Subsystem, see [Configuring Online Subsystem](./getting_started/configuring_subsystem.md) |
| `[EOSSDK]` | `bHasProjectBinary=true` | Makes the engine's EOS modules use the EOS SDK binary that ships with EOSCore |
| `[Voice]` | `bEnabled=true` | Needed for [Voice Chat (OSS)](./multiplayer/voice-chat/voice-chat_oss.md) |
| `[OnlineServices.EOSCore]` | `bEnabled`, `ServicesEnumEntry`, `RegistryPriority` | Settings of the EOSCore Online Services (OSSv2), see [Online Services (OSSv2)](./multiplayer/online-services.md#configuration) |
