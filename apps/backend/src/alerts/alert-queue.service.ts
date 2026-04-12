import { Injectable } from "@nestjs/common";
import { AlertRecord } from "@silverguard/contracts";

@Injectable()
export class AlertQueueService {
  private readonly backlog: AlertRecord[] = [];

  enqueue(alert: AlertRecord) {
    this.backlog.unshift(alert);
  }

  peek() {
    return [...this.backlog];
  }
}
