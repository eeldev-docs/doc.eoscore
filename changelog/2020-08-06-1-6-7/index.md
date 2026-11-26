---
title: EOSCore 1.6.7
slug: 1-6-7
date: 2020-08-06T08:43:33
---

## **General**

- New Commandline Argument: **-AUTH\_LOGIN=**xxx
- New Commandline Argument: **-AUTH\_TOKEN=**xxx
- New Commandline Argument: **-AUTH\_TYPE**=xxx
- You can now **Auto-Login** to the **DevTool** using the above Commandline arguments.
- [**Read more about Commandline Arguments**](/docfiles/commandline_arguments)

## **OnlineSubsystemEOSCore**

- Fixed **bAllowInvites** attribute not being set properly\
  *Thanks to Ding for finding this*
- Made **Experimental** changes to the **OnlineSubsystem**, it might cause **unexpected behavior** and if so, the EOSCore:: plugin might have to be run in **Standalone** or **Packaged build** in the future.
- Added a **CreateEOSCoreSession** node, more settings will be added later

![](./01-09b3413f3f476b1f016bc97168c2f09b.png)
