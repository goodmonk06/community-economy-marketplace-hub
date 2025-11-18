/**
 * Centralized metrics utility
 * Provides abstractions for tracking counters, gauges, and histograms
 * Currently uses in-memory storage, but can be extended to send to external services
 */

import { logger } from './logger';

export interface MetricLabels {
  [key: string]: string | number;
}

export interface IMetricsProvider {
  recordCounter(name: string, value?: number, labels?: MetricLabels): void;
  recordGauge(name: string, value: number, labels?: MetricLabels): void;
  recordHistogram(name: string, value: number, labels?: MetricLabels): void;
  getMetrics(): MetricsSnapshot;
}

export interface MetricsSnapshot {
  counters: Record<string, number>;
  gauges: Record<string, number>;
  histograms: Record<string, number[]>;
}

/**
 * In-memory metrics provider
 * For production, replace with integration to Prometheus, DataDog, etc.
 */
class InMemoryMetricsProvider implements IMetricsProvider {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name;
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    return `${name}{${labelStr}}`;
  }

  recordCounter(name: string, value: number = 1, labels?: MetricLabels): void {
    const key = this.getKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
    logger.debug('Metric counter recorded', { name, value, labels });
  }

  recordGauge(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels);
    this.gauges.set(key, value);
    logger.debug('Metric gauge recorded', { name, value, labels });
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);
    logger.debug('Metric histogram recorded', { name, value, labels });
  }

  getMetrics(): MetricsSnapshot {
    return {
      counters: Object.fromEntries(this.counters.entries()),
      gauges: Object.fromEntries(this.gauges.entries()),
      histograms: Object.fromEntries(this.histograms.entries()),
    };
  }

  reset(): void {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }
}

// Singleton metrics provider
const metricsProvider: IMetricsProvider = new InMemoryMetricsProvider();

/**
 * Record a counter metric
 * Counters always increment and never decrease
 */
export function recordCounter(name: string, value?: number, labels?: MetricLabels): void {
  metricsProvider.recordCounter(name, value, labels);
}

/**
 * Record a gauge metric
 * Gauges can go up and down
 */
export function recordGauge(name: string, value: number, labels?: MetricLabels): void {
  metricsProvider.recordGauge(name, value, labels);
}

/**
 * Record a histogram metric
 * Histograms track distribution of values
 */
export function recordHistogram(name: string, value: number, labels?: MetricLabels): void {
  metricsProvider.recordHistogram(name, value, labels);
}

/**
 * Get current metrics snapshot
 */
export function getMetrics(): MetricsSnapshot {
  return metricsProvider.getMetrics();
}

/**
 * Business metrics helpers
 */
export const BusinessMetrics = {
  listingCreated: (communityId: string) =>
    recordCounter('listing_created', 1, { communityId }),

  listingPublished: (communityId: string) =>
    recordCounter('listing_published', 1, { communityId }),

  orderCreated: (communityId: string, currencyCode: string, isInternal: boolean) =>
    recordCounter('order_created', 1, {
      communityId,
      currencyCode,
      type: isInternal ? 'internal' : 'external',
    }),

  orderStatusChanged: (status: string) =>
    recordCounter('order_status_changed', 1, { status }),

  reviewCreated: (rating: number) =>
    recordCounter('review_created', 1, { rating: rating.toString() }),

  wishlistAdded: (communityId: string) =>
    recordCounter('wishlist_added', 1, { communityId }),

  conversationStarted: (communityId: string) =>
    recordCounter('conversation_started', 1, { communityId }),

  messagesSent: (count: number = 1) =>
    recordCounter('messages_sent', count),

  listingViewed: (listingId: string) =>
    recordCounter('listing_viewed', 1, { listingId }),

  // Gauge metrics
  activeListings: (count: number, communityId: string) =>
    recordGauge('active_listings', count, { communityId }),

  pendingOrders: (count: number, communityId: string) =>
    recordGauge('pending_orders', count, { communityId }),

  // Histogram metrics
  orderValue: (amount: number, currencyCode: string) =>
    recordHistogram('order_value', amount, { currencyCode }),

  responseTime: (durationMs: number, endpoint: string) =>
    recordHistogram('response_time_ms', durationMs, { endpoint }),
};

/**
 * Set custom metrics provider (for testing or production integrations)
 */
export function setMetricsProvider(provider: IMetricsProvider): void {
  Object.assign(metricsProvider, provider);
}
