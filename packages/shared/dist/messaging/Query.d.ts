import { Message } from './Message';
export interface Query extends Message {
    readonly type: string;
    readonly payload?: any;
}
