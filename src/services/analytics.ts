class AnalyticsService {
  private logs: Array<{event: string; timestamp: number; data?: any}> = [];

  log(event: string, data?: any) {
    const logEntry = {
      event,
      timestamp: Date.now(),
      data,
    };
    this.logs.push(logEntry);
    console.log('[Analytics]', event, data);
  }

  getLogs() {
    return this.logs;
  }
}

export const analytics = new AnalyticsService();
