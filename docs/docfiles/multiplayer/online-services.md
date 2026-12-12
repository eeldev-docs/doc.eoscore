---
id: online-services
title: Online Services (OSSv2)
description: Use EOS through the Unreal Online Services (OSSv2) interfaces with the OnlineServicesEOSCore module.
---

# Online Services (OSSv2)

:::warning
Requires EOSCore 2.3.0 and later, and Unreal Engine 5.7 and later.
:::

EOSCore 2.3.0 adds the module **OnlineServicesEOSCore**, an implementation of the engine's **Online Services** (OSSv2) interfaces on top of EOS. Use it when your game calls `UE::Online::GetServices()` instead of the Online Subsystem (OSSv1).

It supports **Auth**, **Presence**, **Lobbies** and **Sessions**. The other OSSv2 interfaces (friends, user info, stats, achievements, leaderboards, title file, user file, commerce and external UI) are not implemented yet. Keep using the [Online Subsystem](../getting_started/configuring_subsystem.md) or the Blueprint nodes for those.

Auth is available in Blueprints too, see [Blueprint nodes](#blueprint-nodes). Presence, Lobbies and Sessions are C++ only for now.

## Requirements
- Unreal Engine 5.7 or later. On older engines, including UE 4.27, only the Blueprint node classes are compiled, and they fail with `not_implemented`.
- The `EOSCore` Online Subsystem must be enabled and configured as before, see [Configuring Online Subsystem](../getting_started/configuring_subsystem.md). OSSv2 uses the EOS platform of the Online Subsystem, and the Online Subsystem keeps ticking it.
- The engine plugin **Online Services** is enabled. EOSCore references it as an optional plugin. If your own module uses the Online Services headers, also list the plugin in your `.uproject` and add `OnlineServicesInterface` to the dependencies of your module:

```json
{ "Name": "OnlineServices", "Enabled": true }
```

```csharp
PrivateDependencyModuleNames.Add("OnlineServicesInterface");
```

## Getting the services
EOSCore registers itself as `EOnlineServices::Epic` with priority 10, so it is used instead of the engine's own EOS services when both are enabled.

```cpp
#include "Online/OnlineServices.h"
#include "Online/Auth.h"

UE::Online::IOnlineServicesPtr Services = UE::Online::GetServices(UE::Online::EOnlineServices::Epic);
UE::Online::IAuthPtr Auth = Services->GetAuthInterface();
```

Use `RegistryPriority` or `ServicesEnumEntry` below to change how it is registered. When both EOSCore and the engine's `OnlineServicesEOS` module are loaded, the one with the higher priority wins.

## Configuration
Add the keys you need to `DefaultEngine.ini`. All of them are optional.

```ini
[OnlineServices.EOSCore]
bEnabled=true
ServicesEnumEntry=Epic
RegistryPriority=10

[OnlineServices.EOSCore.Auth]
bExternalAuthUsesEpicAccount=false
bAutoCreateConnectUser=true

[OnlineServices.EOSCore.Lobbies]
BucketId=EOSCore

[OnlineServices.EOSCore.Sessions]
BucketId=EOSCore
bUseP2PHostAddress=true
```

| Section | Key | Default | Description |
|---|---|---|---|
| `[OnlineServices.EOSCore]` | `bEnabled` | `true` | Registers the EOSCore online services |
| | `ServicesEnumEntry` | `Epic` | The `EOnlineServices` value to register as, for example `GameDefined_0` to use it next to the engine's EOS services |
| | `RegistryPriority` | `10` | Priority in the online services registry. The highest priority wins |
| `[OnlineServices.EOSCore.Auth]` | `bExternalAuthUsesEpicAccount` | `false` | Logs in to Epic Account Services too when you log in with `ExternalAuth` |
| | `bAutoCreateConnectUser` | `true` | Creates a new Connect user when the external account has none |
| `[OnlineServices.EOSCore.Lobbies]` | `BucketId` | `EOSCore` | Bucket of the lobbies. Lobbies from another bucket are not found |
| `[OnlineServices.EOSCore.Sessions]` | `BucketId` | `EOSCore` | Bucket of the sessions |
| | `bUseP2PHostAddress` | `bIsUsingP2PSockets` of the EOSCore net driver | Uses the EOS P2P address of the host as the session address |

## Auth
`IAuth::Login` logs in with these credential types:

| Credentials type | Behaviour |
|---|---|
| `Auto` | Reads `-AUTH_TYPE`, `-AUTH_LOGIN` and `-AUTH_PASSWORD` from the command line (`exchangecode` and `developer`). Without them it uses Persistent Auth and falls back to the Account Portal |
| `AccountPortal`, `PersistentAuth`, `ExchangeCode`, `RefreshToken`, `Password` | Logs in to Epic Account Services, then to Game Services with the Epic id token |
| `Developer` | The Developer Authentication Tool. `CredentialsId` is the host (for example `localhost:6300`) and `CredentialsToken` is the credential name |
| `ExternalAuth` | Logs in to Game Services with an external credential, for example a Steam session ticket. `DeviceIdAccessToken` creates the device id when it does not exist, and `CredentialsId` is used as the display name |

```cpp
UE::Online::FAuthLogin::Params Params;
Params.PlatformUserId = FPlatformMisc::GetPlatformUserForUserIndex(0);
Params.CredentialsType = UE::Online::LoginCredentialsType::Developer;
Params.CredentialsId = TEXT("localhost:6300");
Params.CredentialsToken.Emplace<FString>(TEXT("Player1"));

Auth->Login(MoveTemp(Params)).OnComplete([](const UE::Online::TOnlineResult<UE::Online::FAuthLogin>& Result)
{
	if (Result.IsOk())
	{
		const UE::Online::FAccountId AccountId = Result.GetOkValue().AccountInfo->AccountId;
	}
});
```

- Logout, removal of the Persistent Auth token, refresh before the auth expires and `QueryExternalAuthToken` (Epic id token) are supported.
- `OnLoginStatusChanged` fires when the login status changes.
- Not supported: creating or linking accounts, verified auth tickets and sessions.

## Blueprint nodes
Find the authentication nodes under **EOSCore | Online Services | Auth** and **Is Online Services Available** under **EOSCore | Online Services**. They log in through the Online Services, so the account is registered there and can be used from C++ code that calls `UE::Online::GetServices()`. The existing `EOS_Auth_Login` and `EOS_Connect_Login` nodes call the EOS SDK directly and do not register the account in the Online Services.

On engines older than 5.7 the nodes still exist, but `Online Services Login` and `Online Services Logout` always fire **On Failure** with the error code `not_implemented`.

| Node | Description |
|---|---|
| `Online Services Login` | Logs a local user in. Fires **On Success** with the account, or **On Failure** with the error. If the user is already logged in, it fires **On Success** with the existing account |
| `Online Services Logout` | Logs the account out. Set `Destroy Auth` to also remove the Persistent Auth token |
| `Get Online Login Status` | `NotLoggedIn`, `UsingLocalProfile`, `LoggedInReducedFunctionality` or `LoggedIn` for a local user |
| `Get Online Local Account Id` | The account of a local user. Returns false when the user is not logged in |
| `Get Online Product User Id`, `Get Online Epic Account Id` | Converts the account to the ids that the other EOSCore nodes use |
| `Is Valid (Online Account Id)`, `To String (Online Account Id)` | Helpers for the account id |
| `Is Online Services Available` | True when the module is compiled in, enabled and has an EOS platform |

`Online Services Login` takes a **Login Params** struct:

| Field | Description |
|---|---|
| `Local User Num` | Index of the local player, usually 0 |
| `Login Type` | `Auto`, `AccountPortal`, `PersistentAuth`, `ExchangeCode`, `Developer`, `Password`, `RefreshToken` or `ExternalAuth`, see the table under [Auth](#auth) |
| `Id` | The DevAuthTool host for `Developer` (for example `localhost:6300`), the email for `Password`, or the display name for a `DeviceIdAccessToken` login |
| `Token` | The credential name for `Developer`, the password, the exchange code, the refresh token, or the external token |
| `External Token Type` | Only for `ExternalAuth`, for example `SteamSessionTicket`, `OpenIdAccessToken` or `DeviceIdAccessToken` |
| `Scopes` | Optional. Empty uses `BasicProfile`, `FriendsList` and `Presence` |

Both nodes return a **Result** with `Success`, `Account Id`, `Product User Id`, `Epic Account Id`, `Error Code` and `Error Message`. The `Epic Account Id` is empty for `ExternalAuth` logins without an Epic account.

Call one of the following login events from your local PlayerController, for example when the player presses a sign-in button. Both examples use local player `0`. To try the other method, sign out first. Calling **Online Services Login** again for a signed-in player returns the existing account.

### Sign in with the Developer Authentication Tool

1. Start the Developer Authentication Tool on `localhost:6300` and sign in to a test account. Name the credential `Player1`, or use your own host and credential name in the graph.
2. In a `SignInWithDevTool` custom event, connect **Make EOSCore Online Login Params** to the **Params** input of **Online Services Login**. Set **Login Type** to `Developer`, **Id** to `localhost:6300`, and **Token** to `Player1`.
3. Connect **Result** to **Break EOSCore Online Auth Result**. From **On Success**, set a Blueprint variable named `SignedInAccount` (type **EOSCore Online Account Id**) from **Account Id**. From **On Failure**, connect **Error Message** to **Print String**.

![DevTool login stores the account ID on success and prints the error message on failure.](../../../static/img/online_services_devtool_login.png)

### Sign in with a device ID

1. In a `SignInWithDeviceId` custom event, connect **Make EOSCore Online Login Params** to **Online Services Login**. Set **Login Type** to `ExternalAuth`, **External Token Type** to `DeviceIdAccessToken`, and **Id** to the player's display name, such as `Player`. Leave **Token** empty so EOSCore can create or reuse the device ID.
2. On success, store **Account Id** as in the DevTool example. **Product User Id** identifies the player for EOS Game Services. With the default Connect-only configuration, **Epic Account Id** is empty. On failure, print **Error Message**.

![Device ID login uses External Auth, stores the account ID on success and prints the error message on failure.](../../../static/img/online_services_device_id_login.png)

### Sign in with an Epic account

Use `Auto` in a packaged game. When the game is started from the Epic Games Launcher, it logs in with the exchange code from the command line. Otherwise it uses the stored Persistent Auth login and opens the Account Portal when there is none.

1. In a `SignInWithEpicAccount` custom event, connect **Make EOSCore Online Login Params** to **Online Services Login**. Set **Login Type** to `Auto` and leave **Id** and **Token** empty.
2. From **On Success**, break **Result** and store **Account Id** in `SignedInAccount`.
3. Pass **Epic Account Id** to **EOS Epic Account Id to String**. Compare its **Return Value** with `EOS_Success` and print **String** on success, or `No Epic account` on failure.
4. From **On Failure**, print **Error Message**.

![Auto login stores the account ID and prints the Epic Account ID on success, or the error message on failure.](../../../static/img/online_services_epic_login.png)

To sign out and forget the stored login, enable **Destroy Auth** on **Online Services Logout**. The next `Auto` login then opens the Account Portal again.

### Sign out the local player

1. In a `SignOutLocalPlayer` custom event, add **Get Online Local Account Id** with **Local User Num** set to `0`. Feed its boolean **Return Value** into a **Branch**. The **False** path prints `No local account`.
2. On **True**, pass **Account Id** from the lookup into **Online Services Logout**. Leave **Destroy Auth** unchecked for a normal sign-out. Enable it when the player also wants to remove stored Epic persistent-auth credentials.
3. From **On Success**, print `Signed out`. The graph stores **Result** → **Account Id** in `SignedInAccount`. This is the ID of the account that just signed out. To check whether the player is currently signed in, call **Get Online Login Status** for the same local user.
4. From **On Failure**, pass **Error Message** from **Break EOSCore Online Auth Result** to **Print String**.

![Logout checks for a local account, prints Signed out on success, and displays the error message on failure.](../../../static/img/online_services_logout.png)

The nodes use the default Online Services instance. In a PIE session with several clients, all clients share it, so log in with one client at a time or test with standalone processes.

### Show the local player's login status

Call `ShowLoginStatus` when the account menu opens or after a login or logout completes.

1. Connect the event to a **Branch** and use **Is Online Services Available** as its condition. On **False**, print `Online Services unavailable`. Checking availability first matters because **Get Online Login Status** also returns `NotLoggedIn` when the Auth interface is unavailable.
2. On **True**, connect **Get Online Login Status** for local user `0` to **Switch on EEOSCoreOnlineLoginStatus**. The graph prints a different message for each status. In a menu, use the same outputs to update the status label.

| Status | Example menu message |
|---|---|
| `NotLoggedIn` | Sign in to play online |
| `UsingLocalProfile` | Local profile only |
| `LoggedInReducedFunctionality` | Online features limited |
| `LoggedIn` | Signed in |

![ShowLoginStatus checks service availability and prints a message for each of the four local login states.](../../../static/img/online_services_login_status.png)

### Display the local player's Product User ID

Call `ShowProductUserId` from a development menu to see which EOS Game Services user is active after a DevTool or device ID login.

1. Feed the **Return Value** of **Get Online Local Account Id** for local user `0` into a **Branch**. On **False**, print `No local account`.
2. On **True**, pass **Account Id** to **Get Online Product User Id**. Its output is the typed ID used by EOSCore Game Services nodes. To display it, connect it to **EOS Product User Id to String**.
3. Compare the conversion node's **Return Value** with `EOS_Success`. On success, pass its **String** output to **Print String**. On failure, print `Product User ID unavailable`.

![ShowProductUserId looks up the local account and prints the Product User ID after a successful conversion to text.](../../../static/img/online_services_product_user_id.png)

## Presence
`QueryPresence`, `BatchQueryPresence`, `GetCachedPresence`, `UpdatePresence`, `PartialUpdatePresence` and `OnPresenceUpdated`.

- Presence needs a local user that logged in with an Epic account.
- The status string is stored as the EOS rich text.
- Properties are stored as EOS presence records (at most 32 keys and 255 characters per value). They come back as strings.
- The joinability is stored in the record `EOSCore_Joinability`.
- `PartialUpdatePresence` changes the status string and the rich text together when you set only one of them.

## Lobbies
`CreateLobby`, `FindLobbies`, `JoinLobby`, `LeaveLobby`, `InviteLobbyMember`, `DeclineLobbyInvitation`, `KickLobbyMember`, `PromoteLobbyMember`, `ModifyLobbyJoinPolicy`, `ModifyLobbyAttributes`, `ModifyLobbyMemberAttributes`, `GetJoinedLobbies`, `GetPresenceLobby`, `IsPresenceLobby`, `GetReceivedInvitations` and all lobby events, including join requests from the EOS overlay.

- Attributes (string, int64, double and bool) are written directly as EOS lobby attributes. You do not need a lobby schema. The schema id is stored in the attribute `EOSCORE_SCHEMA`.
- `FindLobbies` can filter by attribute, and find a lobby by id or by target user. EOS needs a few seconds to index a new lobby, so a search right after `CreateLobby` can come back empty.
- Not supported: `RestoreLobbies` and `ModifyLobbySchema`.

## Sessions
`CreateSession`, `UpdateSessionSettings`, `LeaveSession`, `FindSessions`, `JoinSession`, `SendSessionInvite`, `RejectSessionInvite`, the getters and all session events, including join requests from the EOS overlay.

- `CreateSession` needs a `SchemaName` and a `NumMaxConnections` larger than 0.
- Custom settings are written as EOS session attributes. `Public` settings are advertised, `Private` settings are not.
- `FindSessions` adds a filter for the bucket automatically.
- Not supported: LAN sessions and `StartMatchmaking`.

```cpp
UE::Online::FCreateSession::Params Params;
Params.LocalAccountId = AccountId;
Params.SessionName = TEXT("GameSession");
Params.SessionSettings.SchemaName = TEXT("MySchema");
Params.SessionSettings.NumMaxConnections = 4;
Params.SessionSettings.JoinPolicy = UE::Online::ESessionJoinPolicy::Public;
Params.SessionSettings.CustomSettings.Add(TEXT("MAPNAME"), UE::Online::FCustomSessionSetting{ UE::Online::FSchemaVariant(TEXT("Arena")), UE::Online::ESchemaAttributeVisibility::Public, 0 });

Sessions->CreateSession(MoveTemp(Params)).OnComplete([](const UE::Online::TOnlineResult<UE::Online::FCreateSession>& Result)
{
});
```

## Connecting to the host
`IOnlineServices::GetResolvedConnectString` returns the address to travel to, for lobbies and for sessions:

- For P2P lobbies and sessions it returns the P2P address of the host, `EOS:<ProductUserId>:GameSession:<port>`. Use it with the EOSCore net driver, see [Online Subsystem Setup](../getting_started/configuring_subsystem.md).
- For other sessions it returns the host address of the session.

```cpp
UE::Online::FGetResolvedConnectString::Params Params;
Params.LocalAccountId = AccountId;
Params.LobbyId = LobbyId;
const UE::Online::TOnlineResult<UE::Online::FGetResolvedConnectString> Result = Services->GetResolvedConnectString(MoveTemp(Params));
```

## Limits
- The Online Services and the Online Subsystem share one EOS platform and one login. Logging out through the Online Services also logs the user out of the Online Subsystem, and the other way around.
- EOS allows one lobby with presence per user, as in the Online Subsystem.
- The module is tested on UE 5.8 only.
