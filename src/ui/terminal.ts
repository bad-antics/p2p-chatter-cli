import blessed from 'blessed';
import chalk from 'chalk';
import { P2PChatClient } from '../client/chatClient';
import EventEmitter from 'events';

export class TerminalUI extends EventEmitter {
  private screen: blessed.Widgets.Screen;
  private client: P2PChatClient;
  private config: any;
  private currentConversation: string = '';

  constructor(config: any) {
    super();
    this.config = config;
    this.client = new P2PChatClient(config.serverUrl);
    this.client.setToken(config.token);

    // Create screen
    this.screen = blessed.screen({
      mouse: true,
      title: '🔐 P2P Chatter CLI',
      smartCSR: true,
    });

    // Handle escape key to exit
    this.screen.key(['escape', 'q', 'C-c'], () => {
      return process.exit(0);
    });
  }

  async start(): Promise<void> {
    // Create main layout
    const header = blessed.box({
      parent: this.screen,
      top: 0,
      left: 0,
      right: 0,
      height: 3,
      style: {
        bg: 'blue',
        fg: 'white',
      },
      content: ' 🔐 P2P Chatter - End-to-End Encrypted Messaging',
    });

    // Sidebar for conversations
    const sidebar = blessed.list({
      parent: this.screen,
      top: 3,
      left: 0,
      width: 25,
      bottom: 3,
      border: 'line',
      style: {
        selected: {
          bg: 'blue',
          fg: 'white',
        },
        item: {
          fg: 'white',
        },
      },
      mouse: true,
      keys: true,
    });

    // Main message area
    const messageBox = blessed.box({
      parent: this.screen,
      top: 3,
      left: 25,
      right: 0,
      bottom: 4,
      border: 'line',
      scrollable: true,
      mouse: true,
      keys: true,
      style: {
        border: {
          fg: 'cyan',
        },
      },
    });

    // Input box
    const inputBox = blessed.textbox({
      parent: this.screen,
      bottom: 0,
      left: 25,
      right: 0,
      height: 3,
      border: 'line',
      style: {
        border: {
          fg: 'cyan',
        },
      },
      mouse: true,
      keys: true,
    });

    // Footer
    const footer = blessed.box({
      parent: this.screen,
      bottom: 0,
      left: 0,
      width: 25,
      height: 3,
      border: 'line',
      style: {
        fg: 'white',
      },
      content: ' {cyan-fg}Commands:{/}\n q: Quit\n r: Reload',
    });

    // Load conversations
    try {
      const conversations = await this.client.getConversations();
      sidebar.setItems(
        conversations.map((c) => `${c.contactName}${c.unreadCount > 0 ? ` (${c.unreadCount})` : ''}`)
      );

      // Handle conversation selection
      sidebar.on('select', async (item: any, index: number) => {
        const conversation = conversations[index];
        if (conversation) {
          this.currentConversation = conversation.id;
          await this.loadMessages(messageBox, conversation.id);
        }
      });
    } catch (error: any) {
      messageBox.setContent(`{red-fg}Error loading conversations: ${error.message}{/}`);
    }

    // Handle sending messages
    inputBox.on('submit', async () => {
      const content = inputBox.value;
      if (!content.trim()) return;

      try {
        await this.client.sendMessage(
          this.currentConversation,
          content
        );
        inputBox.clearValue();
        await this.loadMessages(messageBox, this.currentConversation);
      } catch (error: any) {
        messageBox.setContent(`{red-fg}Error sending message: ${error.message}{/}`);
      }
    });

    // Reload conversations
    this.screen.key(['r'], async () => {
      try {
        const conversations = await this.client.getConversations();
        sidebar.setItems(
          conversations.map((c) => `${c.contactName}${c.unreadCount > 0 ? ` (${c.unreadCount})` : ''}`)
        );
      } catch (error) {
        messageBox.setContent('{red-fg}Error reloading{/}');
      }
    });

    inputBox.focus();
    this.screen.render();
  }

  private async loadMessages(box: blessed.Widgets.Box, conversationId: string): Promise<void> {
    try {
      const messages = await this.client.getMessages(conversationId);
      let content = '{bold}Messages:{/}\n\n';

      messages.forEach((msg) => {
        const isOwn = msg.senderId === this.config.userId;
        const timestamp = new Date(msg.timestamp).toLocaleTimeString();
        const status = msg.deliveryStatus === 'read' ? '✓✓' : '✓';

        if (isOwn) {
          content += `{blue-fg}You ({dim}${timestamp} ${status}{/dim}){/}\n${msg.content}\n\n`;
        } else {
          content += `{green-fg}${msg.senderId.slice(0, 8)}... ({dim}${timestamp}{/dim}){/}\n${msg.content}\n\n`;
        }
      });

      box.setContent(content);
      box.scrollTo(box.children.length);
    } catch (error: any) {
      box.setContent(`{red-fg}Error loading messages: ${error.message}{/}`);
    }
  }
}

export default TerminalUI;
