# Finding Multiplayer Sessions
The EOSCore plugin comes with a custom “Find EOS Sessions” node that allows you to find custom session attributes.

:::tip TIP
This Example has a Video Tutorial that you can find here: [Related Video](../videos/multiplayer-sessions.mdx)
:::

## Getting Session Attributes
![Image](../../../static/img/find-1024x415.png)

## Filtering Session Results
You can also set a Filter value when searching for sessions, in this example you’ll only receive session results that contain the “eoscore” string.

![Image](../../../static/img/filter.png)


## Find Sessions (Default node)
You can also use the default “Find Sessions” node that comes with UE4 to find EOS Sessions
![Image](../../../static/img/find.png)

## Matchmaking (C++)
:::info
Requires EOSCore 2.2.1 and later.
:::

The `EOSCore` Online Subsystem implements `StartMatchmaking` and `CancelMatchmaking` on the session interface. EOS has no matchmaking service, so EOSCore does a simple quick match:

1. `StartMatchmaking` searches with the search settings. Set `SEARCH_LOBBIES` in the query settings to search lobby sessions.
2. It joins the first session or lobby with a free public slot.
3. When it finds none, it creates a session with the session settings.
4. `OnMatchmakingComplete` is called with the session name and the result. `CancelMatchmaking` stops the search and calls `OnCancelMatchmakingComplete`, as long as it has not started to join or create a session.

```cpp
IOnlineSessionPtr Sessions = Online::GetSubsystem(GetWorld(), TEXT("EOSCore"))->GetSessionInterface();

FOnlineSessionSettings Settings;
Settings.NumPublicConnections = 4;
Settings.bShouldAdvertise = true;
Settings.bUsesPresence = true;
Settings.bUseLobbiesIfAvailable = true;

TSharedRef<FOnlineSessionSearch> Search = MakeShared<FOnlineSessionSearch>();
Search->MaxSearchResults = 20;
Search->QuerySettings.Set(SEARCH_LOBBIES, true, EOnlineComparisonOp::Equals);

TArray<TSharedRef<const FUniqueNetId>> Players;
Players.Add(LocalUserId.ToSharedRef());
Sessions->StartMatchmaking(Players, NAME_GameSession, Settings, Search);
```

When the match is found or created, travel to it as after a normal `JoinSession`, see [Lobby Sessions](./lobby-sessions.md).
