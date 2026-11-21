# Supported Platforms and Features

## Versions

| | Version |
|---|---|
| EOSCore | 2.2.0 |
| EOS SDK (included) | 1.20.0 (1.20.0.3) |

For the engine versions of the current release, see the [Fab listing](https://www.fab.com/listings/8e78818d-4662-4c6d-8ab2-6e22b9d3595e). Older engine versions are available on [Gumroad](https://eeldev.gumroad.com/l/eoscore).

## Platforms

| Platform | Supported | Notes |
|---|---|---|
| Windows (x64) | Yes | |
| Windows ARM64 | Yes | Uses `EOSSDK-Win64-Shippingarm64.dll` |
| Linux (x64) | Yes | Also for dedicated servers |
| Linux ARM64 (`LinuxArm64`) | Yes | Also for dedicated servers. Uses `libEOSSDK-LinuxArm64-Shipping.so` |
| Mac | Yes | |
| Android | Yes | arm64-v8a, armeabi-v7a and x86_64. See [Android Setup](./mobile/android-setup.md) |
| iOS | Yes | See [iOS Setup](./mobile/ios-setup.md) |
| Consoles | No | |

## Plugin Modules

| Module | Description |
|---|---|
| **EOSCore** | Blueprint functions and async nodes for the EOS SDK interfaces (Auth, Connect, Sessions, Lobby, P2P, Stats, Leaderboards, Achievements, Player Data Storage, Title Storage, Ecom, Presence, Friends, UserInfo, UI, RTC, Chat, Anti-Cheat, Sanctions, Reports, Mods, Metrics, Custom Invites, Progression Snapshot) |
| **OnlineSubsystemEOSCore** | The `EOSCore` Online Subsystem, NetDriver and socket subsystem for EOS P2P |
| **EOSCoreWeb** | Blueprint functions for the EOS Web API (Auth, Connect, Player Tickets, Sanctions, Anti-Cheat status, Voice), see [Web API](./web/introduction.md) |
| **EOSCoreShared** | Types shared between the modules |

## Online Subsystem Interfaces
These are the `IOnlineSubsystem` interfaces the EOSCore Online Subsystem implements. Interfaces marked No return `nullptr`, use the EOSCore Blueprint functions for those features instead.

| Interface | Implemented | Notes |
|---|---|---|
| Identity | Yes | Login, logout, automatic login with [-AUTH_TYPE](./commandline_arguments.md) |
| Session | Yes | EOS Sessions, EOS Lobbies (`bUseLobbiesIfAvailable`, see [Lobby Sessions](./multiplayer/lobby-sessions.md)) and LAN sessions. **Join** in the EOS overlay and accepted invites call `OnSessionUserInviteAccepted` |
| Stats | Yes | |
| Leaderboards | Yes | |
| Achievements | Yes | |
| Voice | Yes | See [Voice Chat (OSS)](./multiplayer/voice-chat/voice-chat_oss.md) |
| Store V2 / Purchase | Only when started from the Epic Games Launcher (`-EpicPortal`) | |
| Friends | Yes | Friends list, friend invites, blocked players. Needs an Epic Account login |
| Presence | Yes | Set and query presence, presence change notifications. Needs an Epic Account login |
| User | Yes | User info (display names) and external account id mappings |
| External UI | Partly | `ShowLoginUI` (Account Portal), `ShowFriendsUI` (EOS overlay) and `ShowWebURL`. The other Show functions are not implemented |
| User Cloud | Yes | Files saved to EOS Player Data Storage, see [User Cloud](./interfaces/user-cloud.md). Needs a Product User ID login |
| Title File | Yes | Files from EOS Title Storage, see [Title File](./interfaces/title-file.md). Needs **Title Storage Query Tags** |
| Entitlements | Yes | Entitlements from EOS Ecom, see [Entitlements](./interfaces/entitlements.md). Needs an Epic Account login |
| Party | Yes | Parties on EOS Lobbies, see [Parties](./multiplayer/party.md) |
| Voice Chat (`IVoiceChat`) | Yes | EOS RTC voice rooms, see [Voice Chat (IVoiceChat)](./multiplayer/voice-chat/voice-chat_ivoicechat.md). Not in dedicated server builds |
| Shared Cloud | No | |
| Groups, Chat, Messages, Events, Sharing, Time, Tournaments, Turn Based | No | |
