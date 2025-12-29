import * as readline from 'readline';
import chalk from 'chalk';
import ora from 'ora';
import { CaptchaService } from '../auth';

/**
 * CLI Authentication Manager
 * Handles signup/login in terminal with CAPTCHA
 */

export class CLIAuth {
  private rl: readline.Interface;
  private captcha: CaptchaService;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    this.captcha = new CaptchaService();
  }

  /**
   * Prompt user for input
   */
  private prompt(question: string, isPassword: boolean = false): Promise<string> {
    return new Promise((resolve) => {
      if (isPassword) {
        this.rl.question(question, (answer) => {
          resolve(answer);
        });
      } else {
        this.rl.question(question, (answer) => {
          resolve(answer);
        });
      }
    });
  }

  /**
   * Display signup flow
   */
  async signup(): Promise<{
    username: string;
    password: string;
    captchaId: string;
    captchaResponse: string;
  } | null> {
    console.log(chalk.bold.cyan('\n🔐 P2P Chatter - Sign Up\n'));

    // Get username
    let username = '';
    while (!username) {
      username = await this.prompt('Enter username (3-32 characters): ');
      if (username.length < 3 || username.length > 32 || !/^[a-zA-Z0-9_-]+$/.test(username)) {
        console.log(chalk.red('❌ Invalid username format'));
        username = '';
      }
    }

    // Get password
    let password = '';
    let passwordValid = false;

    while (!passwordValid) {
      password = await this.prompt('Enter password (min 8 chars, uppercase, lowercase, numbers): ');

      if (password.length < 8) {
        console.log(chalk.red('❌ Password must be at least 8 characters'));
        continue;
      }
      if (!/[a-z]/.test(password)) {
        console.log(chalk.red('❌ Password must contain lowercase letters'));
        continue;
      }
      if (!/[A-Z]/.test(password)) {
        console.log(chalk.red('❌ Password must contain uppercase letters'));
        continue;
      }
      if (!/\d/.test(password)) {
        console.log(chalk.red('❌ Password must contain numbers'));
        continue;
      }

      passwordValid = true;
    }

    // Confirm password
    let confirmPassword = '';
    while (confirmPassword !== password) {
      confirmPassword = await this.prompt('Confirm password: ');
      if (confirmPassword !== password) {
        console.log(chalk.red('❌ Passwords do not match'));
      }
    }

    console.log(chalk.green('✓ Password confirmed'));

    // CAPTCHA
    const captchaChallenge = this.captcha.generateChallenge(2); // Medium difficulty
    console.log(chalk.bold('\n🤖 Bot Protection CAPTCHA\n'));

    const displayChallenge = this.captcha.getChallengDisplay(captchaChallenge.id);
    if (displayChallenge) {
      console.log(chalk.yellow(displayChallenge.challenge));
    }

    const captchaResponse = await this.prompt('Your answer: ');

    return {
      username,
      password,
      captchaId: captchaChallenge.id,
      captchaResponse,
    };
  }

  /**
   * Display login flow
   */
  async login(): Promise<{
    username: string;
    password: string;
    captchaId?: string;
    captchaResponse?: string;
  } | null> {
    console.log(chalk.bold.cyan('\n🔐 P2P Chatter - Sign In\n'));

    const username = await this.prompt('Username: ');
    const password = await this.prompt('Password: ');

    // Optional CAPTCHA for login (only if needed)
    let captchaId = undefined;
    let captchaResponse = undefined;

    const needsCaptcha = await this.prompt('Enter CAPTCHA? (y/n): ');
    if (needsCaptcha.toLowerCase() === 'y') {
      const challenge = this.captcha.generateChallenge(1); // Easy difficulty
      console.log(chalk.bold('\n🤖 Bot Protection CAPTCHA\n'));

      const display = this.captcha.getChallengDisplay(challenge.id);
      if (display) {
        console.log(chalk.yellow(display.challenge));
      }

      captchaResponse = await this.prompt('Your answer: ');
      captchaId = challenge.id;
    }

    return {
      username,
      password,
      captchaId,
      captchaResponse,
    };
  }

  /**
   * Show authentication menu
   */
  async showAuthMenu(): Promise<'signup' | 'login' | 'exit'> {
    console.log(chalk.bold.cyan('\n╔════════════════════════════════════╗'));
    console.log(chalk.bold.cyan('║   P2P Chatter - Authentication     ║'));
    console.log(chalk.bold.cyan('╚════════════════════════════════════╝\n'));

    console.log('1. Sign Up');
    console.log('2. Sign In');
    console.log('3. Exit');
    console.log('');

    const choice = await this.prompt('Select option (1-3): ');

    switch (choice) {
      case '1':
        return 'signup';
      case '2':
        return 'login';
      case '3':
        return 'exit';
      default:
        console.log(chalk.red('Invalid option'));
        return this.showAuthMenu();
    }
  }

  /**
   * Show loading spinner
   */
  showSpinner(message: string) {
    return ora(message).start();
  }

  /**
   * Close readline interface
   */
  close(): void {
    this.rl.close();
  }
}

export default CLIAuth;
