---
title: EOSCore 1.6.5
slug: 1-6-5
date: 2020-08-02T21:25:45
---

## **General**

- Changed how callbacks are handled
- Code refactoring
- Updated EOS SDK to version **1.7.1**

## **UI**

- New function: “**Add notify display setings updated**“
- New function: “**Remove notify display settings updated**“

![](./01-0e1ec55a4226703c23b3e22dce2734b6.png)

## **EOS SDK CHANGELOG**

#### **Lobbies**

- **EOS\_LOBBYMODIFICATION\_MAX\_ATTRIBUTE\_LENGTH** has been increased to 64
- Added **EOS\_LOBBY\_SEARCH\_MINCURRENTMEMBERS** for searching for a lobby with a minimum member count
- Added **EOS\_LOBBY\_SEARCH\_MINSLOTSAVAILABLE** for searching for a lobby with minimum available room for new players
- **Bug Fix:** **EOS\_Lobby\_CreateLobby has some additional** logging for invalid parameters

#### **Session Based Matchmaking**

- **EOS\_SESSIONMODIFICATION\_MAX\_SESSION\_ATTRIBUTE\_LENGTH** has been increased to 64

#### **Social Overlay**

- **New:** Adding APIs to support notifying the game about the overlay’s exclusive input state. Exclusive input is defined as all mouse and keyboard input will be captured by the overlay and not will not be received by the game.
  - **EOS\_UI\_AddNotifyDisplaySettingsUpdated**
  - **EOS\_UI\_RemoveNotifyDisplaySettingsUpdated**
- **Bug Fix:** Fixed a bug where the social overlay was never notified when a client leaves a session.
- **Bug Fix:** Fixed a bug where earning first achievement during session would not prompt a notification.
