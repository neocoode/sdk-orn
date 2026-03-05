# @orion/sdkChat

Orion SDK for chat and auth API.

## Install

From npm (when published):

```bash
npm install @orion/sdkChat
# or
yarn add @orion/sdkChat
```

From GitHub:

```bash
yarn add git+https://github.com/neocoode/sdk.git
```

## Usage

```ts
import { connect, createChatId } from '@orion/sdkChat';

const orn = connect({
  baseUrl: 'https://api.example.com',
  clientApiKey: 'YOUR_CLIENT_KEY',
  agentApiKey: 'YOUR_AGENT_KEY',
});

const chatId = orn.chat.createChatId();
const res = await orn.chat.sendMessage({ chatId, content: 'Hello' });
```

## Example (Next.js)

The **sdk-console-nextjs** example is a full chat UI (sidebar with chat list, message area, streaming, filters) using this SDK. From the repo root:

```bash
cd sdk-console-nextjs
yarn install
yarn dev
```

Open http://localhost:3002 and configure API URL and keys in the modal. The example can be copied or downloaded as a reference for integrating the SDK.

## Build

```bash
yarn install
yarn build
```

## Publish

Configure the `repository` URL in `package.json` to your GitHub repo, then:

```bash
yarn build
npm publish --access public
```

For a private npm org, ensure the scope `@orion` is configured in your registry.
