export class ServerWinsStrategy {
    resolve() {
        return 'APPLY_INBOUND';
    }
}
export class ClientWinsStrategy {
    resolve() {
        return 'REJECT_INBOUND';
    }
}
export class DeferStrategy {
    resolve() {
        return 'DEFER';
    }
}
export class RetryStrategy {
    resolve() {
        return 'RETRY';
    }
}
