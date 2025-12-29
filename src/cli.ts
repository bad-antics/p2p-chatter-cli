#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { TerminalUI } from './ui/terminal';
import { P2PChatClient } from './client/chatClient';
import * as fs from 'fs';
import * as path from 'path';

const program = new Command();
const configDir = path.join(process.env.HOME || process.env.USERPROFILE || '.', '.p2p-chatter');
const configFile = path.join(configDir, 'config.json');

// Ensure config directory exists
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
}

let config: any = {};
if (fs.existsSync(configFile)) {
  config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
}

const saveConfig = () => {
  fs.writeFileSync(configFile, JSON.stringify(config, null, 2));
};

program
  .name('p2p-chatter')
  .description(chalk.blue('🔐 P2P Chatter - End-to-End Encrypted CLI Messaging'))
  .version('1.0.0');

// Login command
program
  .command('login')
  .description('Login to P2P Chatter')
  .action(async () => {
    try {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'username',
          message: 'Username:',
          validate: (val) => val.length > 0,
        },
        {
          type: 'password',
          name: 'password',
          message: 'Password:',
          validate: (val) => val.length > 0,
        },
        {
          type: 'input',
          name: 'serverUrl',
          message: 'Server URL (optional):',
          default: 'http://localhost:5000',
        },
      ]);

      const client = new P2PChatClient(answers.serverUrl);
      const spinner = require('ora')('Connecting...');
      spinner.start();

      try {
        const result = await client.login(answers.username, answers.password);
        spinner.succeed('Login successful!');

        config.username = answers.username;
        config.serverUrl = answers.serverUrl;
        config.token = result.token;
        config.userId = result.userId;
        saveConfig();

        console.log(chalk.green(`✓ Welcome, ${answers.username}!`));
      } catch (error: any) {
        spinner.fail('Login failed');
        console.error(chalk.red(`✗ ${error.message}`));
      }
    } catch (error) {
      console.error(chalk.red('✗ Operation cancelled'));
    }
  });

// Start interactive chat
program
  .command('chat')
  .description('Start interactive chat mode')
  .action(async () => {
    if (!config.token || !config.username) {
      console.log(chalk.yellow('⚠ Not logged in. Please login first.\n'));
      console.log(chalk.cyan('Run: p2p-chatter login'));
      return;
    }

    const ui = new TerminalUI(config);
    await ui.start();
  });

// List contacts
program
  .command('contacts')
  .description('List your contacts')
  .action(async () => {
    if (!config.token) {
      console.log(chalk.yellow('⚠ Not logged in. Please login first.'));
      return;
    }

    const client = new P2PChatClient(config.serverUrl);
    client.setToken(config.token);

    try {
      const contacts = await client.getContacts();
      
      if (contacts.length === 0) {
        console.log(chalk.cyan('No contacts yet.'));
        return;
      }

      const table = require('table').table;
      const data = [
        [chalk.bold('Username'), chalk.bold('Status'), chalk.bold('Added')],
        ...contacts.map((c: any) => [
          c.username,
          c.status === 'online' ? chalk.green('● Online') : chalk.gray('● Offline'),
          new Date(c.addedAt).toLocaleDateString(),
        ]),
      ];

      console.log(table(data));
    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to fetch contacts: ${error.message}`));
    }
  });

// List recent conversations
program
  .command('conversations')
  .alias('convs')
  .description('List recent conversations')
  .action(async () => {
    if (!config.token) {
      console.log(chalk.yellow('⚠ Not logged in. Please login first.'));
      return;
    }

    const client = new P2PChatClient(config.serverUrl);
    client.setToken(config.token);

    try {
      const convs = await client.getConversations();
      
      if (convs.length === 0) {
        console.log(chalk.cyan('No conversations yet.'));
        return;
      }

      const table = require('table').table;
      const data = [
        [chalk.bold('Contact'), chalk.bold('Last Message'), chalk.bold('Unread')],
        ...convs.map((c: any) => [
          c.contactName,
          c.lastMessage || '(no messages)',
          c.unreadCount > 0 ? chalk.yellow(c.unreadCount.toString()) : '-',
        ]),
      ];

      console.log(table(data));
    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to fetch conversations: ${error.message}`));
    }
  });

// Send message
program
  .command('send <recipient>')
  .description('Send a message to a recipient')
  .action(async (recipient) => {
    if (!config.token) {
      console.log(chalk.yellow('⚠ Not logged in. Please login first.'));
      return;
    }

    const answers = await inquirer.prompt([
      {
        type: 'editor',
        name: 'message',
        message: 'Enter your message (save and close editor):',
      },
    ]);

    const client = new P2PChatClient(config.serverUrl);
    client.setToken(config.token);

    const spinner = require('ora')('Sending...');
    spinner.start();

    try {
      await client.sendMessage(recipient, answers.message);
      spinner.succeed('Message sent!');
    } catch (error: any) {
      spinner.fail('Failed to send message');
      console.error(chalk.red(`✗ ${error.message}`));
    }
  });

// User profile
program
  .command('profile')
  .description('Show your profile')
  .action(async () => {
    if (!config.token) {
      console.log(chalk.yellow('⚠ Not logged in. Please login first.'));
      return;
    }

    const client = new P2PChatClient(config.serverUrl);
    client.setToken(config.token);

    try {
      const profile = await client.getProfile();
      
      console.log(chalk.cyan.bold('\n👤 Profile\n'));
      console.log(`${chalk.bold('Username:')} ${profile.username}`);
      console.log(`${chalk.bold('User ID:')} ${profile.id}`);
      console.log(`${chalk.bold('Status:')} ${profile.status === 'online' ? chalk.green('● Online') : chalk.gray('● Offline')}`);
      console.log(`${chalk.bold('Member Since:')} ${new Date(profile.createdAt).toLocaleDateString()}`);
      console.log();
    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to fetch profile: ${error.message}`));
    }
  });

// Logout
program
  .command('logout')
  .description('Logout from P2P Chatter')
  .action(() => {
    delete config.token;
    delete config.username;
    delete config.userId;
    saveConfig();
    console.log(chalk.green('✓ Logged out'));
  });

// Help on no arguments
if (!process.argv.slice(2).length) {
  program.outputHelp();
}

program.parse(process.argv);
