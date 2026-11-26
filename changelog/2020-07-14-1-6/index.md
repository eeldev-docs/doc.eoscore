---
title: EOSCore 1.6
slug: 1-6
date: 2020-07-14T23:36:42
---

## **General Changes**

- Changed Tick mechanics for **EOSCore::** and **OnlineSubsystemEOSCore::**

## **Example Project**

- The example project has been updated, available: [https://eeldev.com/index.php/eoscore/](https://eeldev.com/index.php/eoscore/)

## **IOnlineSessions**

- The IOnlineSessions Interface is partially implemented
- You can now use “**CreateSession**” node to create a game session
- You can now use “**FindSessions**” node to find game sessions
- You can now use “**JoinSession**” node to join game sessions

![](./01-create.png)

![](./02-find.png)

![](./03-join.png)

## **Chat**

- A EOSCore:: exlusive Chat Interface is now **available**!
- Send / Receive chat messages between clients
- The Chat interface will automatically establish a connection between the two clients
- The Chat Interface utilize the **P2P** Interface, eliminating the possiblity of leaking sensitive information about the clients

![](./04-listen.png)

Listen for chat messages

![](./05-send.png)

Send a chat message
