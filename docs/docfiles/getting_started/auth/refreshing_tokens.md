---
sidebar_position: 2
---
# Refreshing Tokens

## Refresh Login Tokens
Epic Online Services authentication has to be refreshed every XX minutes (depending on which authentication method was used) to keep the logged in session active.
- [You can read more about this here](https://dev.epicgames.com/docs/epic-online-services/eos-fundamentals/connect-interface)

## Login Node
- The login node handles automatic token refreshing when using an [Epic Account](./auth_epic.md) or a [DeviceId account](./auth_deviceid.md)
- For a [Steam session ticket](./auth_steam_session.md) login, the plugin refreshes the login with the ticket you pass to **Update Steam Session Ticket**. Get a new ticket from Steam and call it before the login expires
- For other external accounts (for example Discord, OpenID or Google) the plugin can't get a new token. In C++, bind `OnConnectAuthExpiring` and call `RefreshConnectLoginWithToken`, see [Online Subsystem Login (C++)](./oss_login.md#refreshing-external-tokens). In Blueprint, use the sample below and log in again with **EOS_Connect_Login** and a new token

## Listening for Expiration
- You can listen/wait for auth expiration and the EOS SDK will notify you when it's time to refresh login tokens, see the sample below
- *Depending on your game you can add this to your Game Instance or any other persistent object (for example)*

![Image](../../../../static/img/connect_authnotifyauthexpiration.png)