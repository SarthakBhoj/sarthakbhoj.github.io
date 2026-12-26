export type CommunicationMode = 'sync' | 'async';

export interface MicroserviceHop {
  step: number;
  from: string;
  to: string;
  channel: 'SYNC_HTTP' | 'ASYNC_BROKER' | 'ERROR';
  message: string;
  latencyMs: number;
  status: 'OK' | 'BUFFERED' | 'ERROR';
}

export interface MicroserviceSimulationResult {
  mode: CommunicationMode;
  downstreamUnavailable: boolean;
  clientResponseCode: number;
  clientWaitLatencyMs: number;
  totalBackgroundLatencyMs: number;
  summary: string;
  hops: MicroserviceHop[];
}

export function simulateMicroserviceCommunication(
  mode: CommunicationMode,
  downstreamUnavailable: boolean
): MicroserviceSimulationResult {
  if (mode === 'sync') {
    const hops: MicroserviceHop[] = [
      {
        step: 1,
        from: 'Client',
        to: 'API Gateway',
        channel: 'SYNC_HTTP',
        message: 'POST /orders { productId: 501, qty: 2 } (Client socket waiting)',
        latencyMs: 8,
        status: 'OK',
      },
      {
        step: 2,
        from: 'API Gateway',
        to: 'Order Service',
        channel: 'SYNC_HTTP',
        message: 'Forwards HTTP request to Order Service',
        latencyMs: 12,
        status: 'OK',
      },
      {
        step: 3,
        from: 'Order Service',
        to: 'Inventory Service',
        channel: downstreamUnavailable ? 'ERROR' : 'SYNC_HTTP',
        message: downstreamUnavailable
          ? 'Blocking call POST /inventory/reserve FAILED (Connection refused / 503)'
          : 'Blocking REST call POST /inventory/reserve succeeds synchronously',
        latencyMs: downstreamUnavailable ? 85 : 42,
        status: downstreamUnavailable ? 'ERROR' : 'OK',
      },
    ];

    if (downstreamUnavailable) {
      return {
        mode,
        downstreamUnavailable,
        clientResponseCode: 503,
        clientWaitLatencyMs: 105,
        totalBackgroundLatencyMs: 105,
        summary:
          'Synchronous failure: Order Service blocked waiting for Inventory Service; caller received HTTP 503.',
        hops,
      };
    }

    hops.push({
      step: 4,
      from: 'Order Service',
      to: 'Client',
      channel: 'SYNC_HTTP',
      message: 'HTTP 201 Created returned only after Inventory reservation confirmed',
      latencyMs: 6,
      status: 'OK',
    });

    return {
      mode,
      downstreamUnavailable,
      clientResponseCode: 201,
      clientWaitLatencyMs: 68,
      totalBackgroundLatencyMs: 68,
      summary:
        'Synchronous HTTP 201: Immediate inventory consistency guaranteed before response, tightly coupled in time.',
      hops,
    };
  }

  // Asynchronous Message Broker Mode
  const hops: MicroserviceHop[] = [
    {
      step: 1,
      from: 'Client',
      to: 'API Gateway',
      channel: 'SYNC_HTTP',
      message: 'POST /orders -> Gateway routes synchronously to Order Service',
      latencyMs: 8,
      status: 'OK',
    },
    {
      step: 2,
      from: 'Order Service',
      to: 'Message Broker',
      channel: 'ASYNC_BROKER',
      message: 'Order Service commits local order & publishes `OrderCreatedEvent`',
      latencyMs: 14,
      status: 'OK',
    },
    {
      step: 3,
      from: 'Order Service',
      to: 'Client',
      channel: 'SYNC_HTTP',
      message: 'Returns HTTP 202 Accepted immediately without waiting for downstream consumers',
      latencyMs: 4,
      status: 'OK',
    },
    {
      step: 4,
      from: 'Message Broker',
      to: 'Inventory Service',
      channel: downstreamUnavailable ? 'ERROR' : 'ASYNC_BROKER',
      message: downstreamUnavailable
        ? 'Inventory Service OFFLINE — event safely retained in broker queue for retry'
        : 'Inventory consumer processes `OrderCreatedEvent` asynchronously',
      latencyMs: downstreamUnavailable ? 0 : 48,
      status: downstreamUnavailable ? 'BUFFERED' : 'OK',
    },
    {
      step: 5,
      from: 'Message Broker',
      to: 'Notification Service',
      channel: 'ASYNC_BROKER',
      message: 'Notification consumer independently dispatches order confirmation receipt',
      latencyMs: 55,
      status: 'OK',
    },
  ];

  return {
    mode,
    downstreamUnavailable,
    clientResponseCode: 202,
    clientWaitLatencyMs: 26,
    totalBackgroundLatencyMs: downstreamUnavailable ? 81 : 129,
    summary: downstreamUnavailable
      ? 'Client still received fast 202 Accepted (26ms); Message Broker buffered the event for Inventory recovery.'
      : 'Order accepted cleanly in 26ms while Inventory and Notification consumers processed asynchronously.',
    hops,
  };
}
