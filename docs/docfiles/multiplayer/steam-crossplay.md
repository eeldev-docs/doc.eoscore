---
title: Steam Crossplay
description: Enable multiplayer between Steam and Epic Games Store builds with EOSCore and CrossplayCore.
---

# Steam Crossplay

Use the [CrossplayCore plugin](https://crossplaycore.eeldev.com/) alongside EOSCore to let players on Steam and the Epic Games Store find and join the same multiplayer games.

Steam players sign in to EOS Connect with their Steam account. Epic Games Store players can sign in through the Epic Games Launcher. Both builds use the same EOS product, sandbox, and deployment so their players can join the same EOS lobbies. With EOSCore enabled, CrossplayCore uses the EOS platform configured in EOSCore.

## Set up both builds

1. Enable EOSCore and CrossplayCore, then follow [CrossplayCore's EOSCore setup](https://crossplaycore.eeldev.com/docfiles/getting_started/eos-setup#with-eoscore-recommended).
2. Set up your Steam App ID and the Steam identity provider using the [Steam setup guide](https://crossplaycore.eeldev.com/docfiles/getting_started/steam-setup).
3. Configure the Epic Games Store build for [Epic Games Launcher authentication](../getting_started/auth/auth_epic_launcher.md). Select the same EOS deployment for both builds.
4. Create and search for **EOS lobbies** for cross-store play. Steam lobbies are for Steam players.

## Blueprint flow

Call **Crossplay Login** on each client. On success, the host calls **Create Crossplay Lobby**. The other player calls **Find Crossplay Lobbies** and passes a result's lobby ID to **Join Crossplay Lobby**. The lobby owner then calls **Start Crossplay Match**.

Follow the [CrossplayCore Quick Start](https://crossplaycore.eeldev.com/docfiles/getting_started/quick-start) for the Blueprint graphs and success and failure pins. Test with a Steam build and an Epic Games Store build, then swap which build hosts.
