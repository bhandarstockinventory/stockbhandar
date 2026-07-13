import { Message } from './Message';
export interface Command extends Message {
    readonly type: string;
    readonly payload?: any;
}
