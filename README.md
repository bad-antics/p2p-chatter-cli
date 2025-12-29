# P2P Chatter CLI

Command-line interface for P2P Chatter - Terminal-based end-to-end encrypted messaging.

## Features

- **Interactive Chat Mode** - Real-time messaging in the terminal
- **Command-Line Interface** - Use commands for quick operations
- **Contact Management** - Add, list, and manage contacts
- **Conversation History** - View message history
- **Group Messaging** - Create and chat in groups
- **File Sharing** - Share encrypted files via CLI
- **Message Reactions** - React to messages with emojis
- **Cross-Platform** - Works on Windows, macOS, and Linux

## Installation

```bash
npm install -g p2p-chatter-cli
# or
npm install
npm run build
npm start
```

## Usage

### Start Interactive Mode

```bash
p2p-chatter chat
```

This opens an interactive terminal UI with:
- Left sidebar: Conversations, groups, and contacts
- Main area: Message history
- Input area: Type and send messages
- Real-time updates

### Command Mode

#### Login

```bash
p2p-chatter login
```

Prompts for username and password. Creates local config file.

#### List Contacts

```bash
p2p-chatter contacts
```

Shows all your contacts with their status.

#### List Conversations

```bash
p2p-chatter conversations
# or
p2p-chatter convs
```

Shows recent conversations with unread count.

#### Send Message

```bash
p2p-chatter send <username>
```

Opens editor to compose and send a message.

#### View Profile

```bash
p2p-chatter profile
```

Shows your account profile and status.

#### Logout

```bash
p2p-chatter logout
```

Clears local authentication.

## Configuration

Configuration stored in `~/.p2p-chatter/config.json`:

```json
{
  "username": "your_username",
  "serverUrl": "http://localhost:5000",
  "token": "your_auth_token",
  "userId": "your_user_id"
}
```

## Keyboard Shortcuts

### Interactive Mode

- `q` - Quit
- `Escape` - Exit
- `Ctrl+C` - Force exit
- `r` - Reload conversations
- `↑/↓` - Navigate conversations
- `Enter` - Send message
- `Tab` - Switch focus between sidebar and input

## Architecture

### Client Architecture

```
P2PChatClient
├── Authentication
│   ├── login()
│   ├── register()
│   └── logout()
├── Messaging
│   ├── getConversations()
│   ├── getMessages()
│   ├── sendMessage()
│   └── markAsRead()
├── Contacts
│   ├── getContacts()
│   ├── addContact()
│   └── removeContact()
├── Groups
│   ├── createGroup()
│   ├── getGroups()
│   └── getGroupMembers()
└── Utilities
    ├── searchMessages()
    ├── uploadFile()
    └── getNetworkStats()
```

### Terminal UI

Uses Blessed for terminal rendering:
- Screen management
- Interactive widgets
- Mouse and keyboard support
- Real-time updates

## API Endpoints Used

- `POST /auth/login` - Authenticate user
- `POST /auth/register` - Create account
- `GET /user/profile` - Get user profile
- `GET /contacts` - List contacts
- `POST /contacts` - Add contact
- `GET /conversations` - List conversations
- `GET /conversations/:id/messages` - Get message history
- `POST /messages` - Send message
- `POST /messages/:id/reactions` - Add reaction
- `GET /groups` - List groups
- `POST /groups` - Create group

## Encryption

All messages are encrypted with:
- **ECDH** (prime256v1) for key exchange
- **AES-256-GCM** for message encryption
- **ECDSA** for signature verification
- **Dual-layer encryption** with Packet-Cypher-Action

End-to-end encryption ensures messages are encrypted on your device and decrypted only on the recipient's device.

## Performance

- Minimal memory footprint
- Efficient message pagination
- Connection pooling
- Optimized rendering for large message histories

## Requirements

- Node.js 18+
- Terminal with 80x24 minimum size for interactive mode
- Network connection to P2P Chatter server

## Troubleshooting

### Connection Failed
- Verify server URL is correct: `p2p-chatter login`
- Check server is running
- Check firewall rules

### Terminal Display Issues
- Ensure terminal supports 256 colors
- Use `TERM=xterm-256color` environment variable
- Try a different terminal emulator

### Messages Not Sending
- Check network connection
- Verify you're logged in
- Check if recipient is online

## Building Standalone Executable

```bash
npm run build
npm install -g .

# Or create single binary with pkg:
npx pkg . --output p2p-chatter
```

## Tech Stack

- **CLI Framework**: Commander.js
- **Terminal UI**: Blessed
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Language**: TypeScript
- **Build**: Vite / tsc

## Contributing

Contributions welcome! Follow existing code style and add tests for new features.

## License

MIT - See LICENSE file for details

## Attribution

Created by antX (bad-antics) as part of the P2P Chatter ecosystem.

## Related Projects

- [P2P Chatter](https://github.com/bad-antics/p2p-chatter) - Core messaging backend
- [P2P Chatter Web UI](https://github.com/bad-antics/p2p-chatter-ui) - React web interface
- [Packet Cypher Action](https://github.com/bad-antics/Packet-Cypher-Action) - Encryption library
