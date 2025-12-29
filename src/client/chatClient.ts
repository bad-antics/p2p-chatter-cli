import axios, { AxiosInstance } from 'axios';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: number;
  isRead: boolean;
  deliveryStatus: 'sent' | 'delivered' | 'read';
}

export interface Contact {
  id: string;
  username: string;
  status: 'online' | 'offline' | 'idle';
  addedAt: string;
}

export interface Conversation {
  id: string;
  contactName: string;
  lastMessage?: string;
  lastMessageTime?: number;
  unreadCount: number;
}

export interface UserProfile {
  id: string;
  username: string;
  status: 'online' | 'offline' | 'idle';
  createdAt: string;
}

export class P2PChatClient {
  private api: AxiosInstance;
  private token: string = '';

  constructor(baseURL: string = 'http://localhost:5000') {
    this.api = axios.create({
      baseURL,
      timeout: 10000,
    });

    this.api.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });
  }

  setToken(token: string) {
    this.token = token;
  }

  async login(username: string, password: string): Promise<{ token: string; userId: string }> {
    const response = await this.api.post('/auth/login', { username, password });
    return response.data;
  }

  async register(username: string, password: string): Promise<{ token: string; userId: string }> {
    const response = await this.api.post('/auth/register', { username, password });
    return response.data;
  }

  async getProfile(): Promise<UserProfile> {
    const response = await this.api.get('/user/profile');
    return response.data;
  }

  async getContacts(): Promise<Contact[]> {
    const response = await this.api.get('/contacts');
    return response.data;
  }

  async addContact(username: string): Promise<Contact> {
    const response = await this.api.post('/contacts', { username });
    return response.data;
  }

  async removeContact(contactId: string): Promise<void> {
    await this.api.delete(`/contacts/${contactId}`);
  }

  async getConversations(): Promise<Conversation[]> {
    const response = await this.api.get('/conversations');
    return response.data;
  }

  async getMessages(conversationId: string, limit: number = 50): Promise<ChatMessage[]> {
    const response = await this.api.get(`/conversations/${conversationId}/messages`, {
      params: { limit },
    });
    return response.data;
  }

  async sendMessage(recipient: string, content: string): Promise<ChatMessage> {
    const response = await this.api.post('/messages', {
      recipient,
      content,
    });
    return response.data;
  }

  async sendGroupMessage(groupId: string, content: string): Promise<ChatMessage> {
    const response = await this.api.post('/messages/group', {
      groupId,
      content,
    });
    return response.data;
  }

  async markAsRead(messageId: string): Promise<void> {
    await this.api.put(`/messages/${messageId}/read`);
  }

  async addReaction(messageId: string, emoji: string): Promise<void> {
    await this.api.post(`/messages/${messageId}/reactions`, { emoji });
  }

  async removeReaction(messageId: string, emoji: string): Promise<void> {
    await this.api.delete(`/messages/${messageId}/reactions/${emoji}`);
  }

  async createGroup(name: string, description?: string): Promise<any> {
    const response = await this.api.post('/groups', {
      name,
      description,
    });
    return response.data;
  }

  async getGroups(): Promise<any[]> {
    const response = await this.api.get('/groups');
    return response.data;
  }

  async getGroupMembers(groupId: string): Promise<any[]> {
    const response = await this.api.get(`/groups/${groupId}/members`);
    return response.data;
  }

  async uploadFile(file: Buffer, filename: string): Promise<any> {
    const formData = new FormData();
    formData.append('file', new Blob([file]), filename);

    const response = await this.api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async searchMessages(query: string): Promise<ChatMessage[]> {
    const response = await this.api.get('/messages/search', {
      params: { q: query },
    });
    return response.data;
  }

  async getNetworkStats(): Promise<any> {
    const response = await this.api.get('/network/stats');
    return response.data;
  }
}

export default P2PChatClient;
