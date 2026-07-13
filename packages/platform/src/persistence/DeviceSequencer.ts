export interface DeviceSequenceState {
  deviceId: string;
  currentSequence: number;
}

export class DeviceSequencer {
  constructor(private storage: any /* StorageAdapter or Local DB */) {}

  async getNextSequence(deviceId: string): Promise<number> {
    let state = await this.storage.getEntity('sequenceState', deviceId);
    if (!state) {
      state = { deviceId, currentSequence: 0 };
    }

    state.currentSequence += 1;
    await this.storage.saveEntity('sequenceState', state);

    return state.currentSequence;
  }
}
