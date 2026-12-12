# Parties

:::warning
Requires EOSCore 2.2.0 and later. Request to join, advertised parties and command line invites require EOSCore 2.2.1 and later.
:::

The Online Subsystem implements `IOnlinePartySystem` on top of **EOS Lobbies**. Use it to keep a group of friends together between matches, with invites, party data, presence and a voice room.

This is a C++ interface, get it with `GetPartyInterface()`. There are no Blueprint nodes for it. In Blueprint, use the **EOSCore > Lobby** functions, see [Lobby](../interfaces/lobby.md).

## Requirements
- The player is logged in to the EOSCore Online Subsystem with a Product User ID.
- Lobbies are enabled for your product, and the client policy allows the lobby actions.
- For invites through the EOS overlay and for presence, the player also needs an Epic Account login.

## How parties use lobbies
- A party is a lobby in the bucket `EOSCoreParty:<PartyTypeId>`. Session lobbies and party lobbies never show up in each other's searches.
- One party per party type and local player. **CreateParty** fails with `AlreadyInPartyOfSpecifiedType` when the player is already in a party of that type.
- **MaxMembers** of the party configuration is the lobby size, `4` when it is not set, and at most the EOS lobby limit.
- **PresencePermissions** set to `Noone` or `Leader` makes the lobby invite only. Other values allow joining through presence.
- **InvitePermissions** set to `Noone` turns invites off.
- The party configuration is stored in the lobby attribute `EOSCORE_PARTYCONFIG`, so every member reads the same configuration.

## Functions

| Area | Functions |
|---|---|
| Parties | `CreateParty`, `JoinParty`, `LeaveParty`, `UpdateParty`, `GetJoinedParties`, `GetParty`, `CleanupParties` |
| Members | `GetPartyMembers`, `GetPartyMember`, `GetPartyMemberCount`, `IsMemberLeader`, `KickMember`, `PromoteMember` |
| Invites | `SendInvitation`, `RejectInvitation`, `ClearInvitations`, `GetPendingInvites`, `GetPendingInvitedUsers`, `RestoreInvites` |
| Data | `UpdatePartyData`, `UpdatePartyMemberData`, `GetPartyData`, `GetPartyMemberData` |
| Join info | `MakeJoinInfo`, `MakeJoinInfoJson`, `MakeJoinInfoFromJson`, `MakeTokenFromJoinInfo`, `MakeJoinInfoFromToken`, `QueryPartyJoinability`, `GetAdvertisedParty`, `ConsumePendingCommandLineInvite` |
| Request to join | `RequestToJoinParty`, `GetPendingRequestsToJoin`, `ApproveJoinRequest`, `ClearRequestToJoinParty` |

- **Invites** are EOS lobby invites. `RestoreInvites` downloads the pending invites with `EOS_Lobby_QueryInvites`. Accepting an invite or using **Join** in the EOS overlay joins the party, and leaves a party of the same type first.
- **Party data and member data** are stored as lobby and lobby member attributes, one attribute per key, named `<Namespace>:<Key>`. Only the party leader can call `UpdatePartyData`. Each member updates its own member data.
- The member display name is stored in the member attribute `EOSCORE_DISPLAYNAME`.
- **Join info** works with the lobby id. A token from `MakeTokenFromJoinInfo` can be sent to a friend another way, and `MakeJoinInfoFromToken` turns it back into join info for `JoinParty`.

## Delegates
| Delegate | Called when |
|---|---|
| **OnPartyJoined**, **OnPartyExited** | The local player joins or leaves a party |
| **OnPartyStateChanged** | The state of a party changes, for example while it is created or left |
| **OnPartyMemberJoined**, **OnPartyMemberExited**, **OnPartyMemberPromoted** | A member joins, leaves or becomes the leader |
| **OnPartyConfigChanged** | The party configuration changes |
| **OnPartyDataReceived**, **OnPartyMemberDataReceived** | Party data or member data changes |
| **OnPartyInviteReceivedEx**, **OnPartyInviteRemovedEx**, **OnPartyInvitesChanged** | An invite is received or removed |
| **OnPartyRequestToJoinReceived**, **OnPartyRequestToJoinRemoved** | A player asks to join the party, or the request is approved, rejected or cleared (UE 5.0 and later) |

## Presence and voice
- With **Enable Party Presence** (on by default), the party lobby is created and joined with presence, so friends see the party in EOS presence. With the [Steam Integrated Platform](../settings_reference.md#steam-integrated-platform) it is shown in Steam too. EOS allows only one lobby with presence: when another lobby already has presence, the party is created or joined without it.
- With **Enable Party Voice Chat** (on by default) and `bChatEnabled` in the party configuration, the lobby gets an RTC voice room that joins automatically. The [IVoiceChat](./voice-chat/voice-chat_ivoicechat.md) interface adds it as a channel named after the lobby id. **Enable RTC** must be on in your EOS configuration.

See [Project Settings](../settings_reference.md#voice-chat-and-party).

## Example
```cpp
#include "OnlineSubsystem.h"
#include "OnlineSubsystemUtils.h"
#include "Interfaces/OnlinePartyInterface.h"
#include "Interfaces/OnlineIdentityInterface.h"

void AMyPlayerController::CreatePartyAndInvite(FUniqueNetIdRef FriendId)
{
	IOnlineSubsystem* Subsystem = Online::GetSubsystem(GetWorld(), TEXT("EOSCore"));
	IOnlinePartyPtr Party = Subsystem ? Subsystem->GetPartyInterface() : nullptr;
	FUniqueNetIdPtr LocalUserId = Subsystem ? Subsystem->GetIdentityInterface()->GetUniquePlayerId(0) : nullptr;
	if (!Party.IsValid() || !LocalUserId.IsValid())
	{
		return;
	}

	FPartyConfiguration Config;
	Config.MaxMembers = 4;
	Config.bChatEnabled = true;
	Config.PresencePermissions = PartySystemPermissions::EPermissionType::Friends;
	Config.InvitePermissions = PartySystemPermissions::EPermissionType::Anyone;

	Party->CreateParty(*LocalUserId, IOnlinePartySystem::GetPrimaryPartyTypeId(), Config, FOnCreatePartyComplete::CreateLambda([Party, FriendId](const FUniqueNetId& LocalUserId, const TSharedPtr<const FOnlinePartyId>& PartyId, const ECreatePartyCompletionResult Result)
	{
		if (Result == ECreatePartyCompletionResult::Succeeded && PartyId.IsValid())
		{
			Party->SendInvitation(LocalUserId, *PartyId, FPartyInvitationRecipient(*FriendId));
		}
	}));
}
```

On the friend's side, bind **OnPartyInviteReceivedEx** and call `JoinParty` with the invite, or let the player accept the invite in the EOS overlay.

## Request to join
:::info
Requires EOSCore 2.2.1 and later, and UE 5.0 and later.
:::

A player who is not invited can ask the party leader to let them in. The request is sent with **EOS Custom Invites**, so Custom Invites must be enabled for your product.

1. The player calls `RequestToJoinParty` with the party leader as the recipient.
2. The leader gets **OnPartyRequestToJoinReceived**, and `GetPendingRequestsToJoin` lists the open requests.
3. The leader accepts with `ApproveJoinRequest` (approved) or `SendInvitation`. EOSCore then sends a lobby invite, and the player joins the party automatically.
4. `ApproveJoinRequest` with `bIsApproved` false, or `ClearRequestToJoinParty`, rejects the request. **OnPartyRequestToJoinRemoved** is called.

`CanRequestAnInvite` is true on the join info of an EOSCore party.

```cpp
void AMyPlayerController::AskToJoin(FUniqueNetIdRef LeaderId)
{
	IOnlineSubsystem* Subsystem = Online::GetSubsystem(GetWorld(), TEXT("EOSCore"));
	IOnlinePartyPtr Party = Subsystem ? Subsystem->GetPartyInterface() : nullptr;
	FUniqueNetIdPtr LocalUserId = Subsystem ? Subsystem->GetIdentityInterface()->GetUniquePlayerId(0) : nullptr;
	if (!Party.IsValid() || !LocalUserId.IsValid())
	{
		return;
	}

	Party->RequestToJoinParty(*LocalUserId, IOnlinePartySystem::GetPrimaryPartyTypeId(), FPartyInvitationRecipient(LeaderId), FOnRequestToJoinPartyComplete::CreateLambda([](const FUniqueNetId& LocalUserId, const FUniqueNetId& PartyLeaderId, const FDateTime& ExpiresAt, const ERequestToJoinPartyCompletionResult Result)
	{
	}));
}

void AMyPlayerController::BindJoinRequests()
{
	IOnlinePartyPtr Party = Online::GetSubsystem(GetWorld(), TEXT("EOSCore"))->GetPartyInterface();
	Party->AddOnPartyRequestToJoinReceivedDelegate_Handle(FOnPartyRequestToJoinReceivedDelegate::CreateLambda([Party](const FUniqueNetId& LocalUserId, const FOnlinePartyId& PartyId, const FUniqueNetId& RequesterId, const IOnlinePartyRequestToJoinInfo& Request)
	{
		Party->ApproveJoinRequest(LocalUserId, PartyId, RequesterId, true);
	}));
}
```

## Advertised party
:::info
Requires EOSCore 2.2.1 and later.
:::

When a party has presence (**Enable Party Presence**), EOSCore writes the lobby id into the player's EOS presence, in the record `EOSCORE_PARTY_<PartyTypeId>`. `GetAdvertisedParty` reads it from the presence of a friend or a local user and returns join info for `JoinParty`. Both players need an Epic Account login, and the friend's presence must be queried first.

## Command line invite
:::info
Requires EOSCore 2.2.1 and later.
:::

Start the game with `-EOSCorePartyJoin=<token>` to join a party at startup. The token comes from `MakeTokenFromJoinInfo`. `ConsumePendingCommandLineInvite` reads it once and returns the join info, call it after login and pass the result to `JoinParty`.

## Not supported
These functions do nothing, return an empty result or fail through their delegate:

- `GetPendingJoinRequests` and `RespondToQueryJoinability`.
- Join in progress (`JIPFromWithinParty`, `ApproveJIPRequest`) on engine versions that still have it.
- `CancelInvitation`, because EOS lobby invites can't be withdrawn.
- `RestoreParties` succeeds without restoring anything.
