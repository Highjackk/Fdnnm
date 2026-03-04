const fs = require('fs');
const path = require('path');

/**
 * Performance Optimizer Module
 * Handles caching, rate limiting, and performance monitoring
 */

class PerformanceOptimizer {
  constructor() {
    this.cache = new Map();
    this.rateLimits = new Map();
    this.metrics = {
      totalRequests: 0,
      totalErrors: 0,
      averageResponseTime: 0,
      peakMemory: 0
    };
  }

  /**
   * Cache management
   */
  setCache(key, value, ttl = 5 * 60 * 1000) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
  }

  getCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return cached.value;
  }

  clearCache(pattern = null) {
    if (!pattern) {
      this.cache.clear();
      return;
    }

    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Rate limiting
   */
  checkRateLimit(userId, limit = 10, windowMs = 60000) {
    const now = Date.now();
    const key = `ratelimit:${userId}`;

    if (!this.rateLimits.has(key)) {
      this.rateLimits.set(key, {
        count: 1,
        resetAt: now + windowMs
      });
      return { allowed: true, remaining: limit - 1 };
    }

    const record = this.rateLimits.get(key);

    if (now > record.resetAt) {
      record.count = 1;
      record.resetAt = now + windowMs;
      return { allowed: true, remaining: limit - 1 };
    }

    record.count++;

    if (record.count > limit) {
      return { 
        allowed: false, 
        remaining: 0,
        resetAt: record.resetAt
      };
    }

    return { 
      allowed: true, 
      remaining: limit - record.count 
    };
  }

  /**
   * Performance monitoring
   */
  recordRequest(startTime, success = true) {
    this.metrics.totalRequests++;
    if (!success) this.metrics.totalErrors++;

    const responseTime = Date.now() - startTime;
    const totalTime = this.metrics.averageResponseTime * (this.metrics.totalRequests - 1) + responseTime;
    this.metrics.averageResponseTime = totalTime / this.metrics.totalRequests;

    const memUsage = process.memoryUsage().heapUsed;
    if (memUsage > this.metrics.peakMemory) {
      this.metrics.peakMemory = memUsage;
    }
  }

  getMetrics() {
    return {
      ...this.metrics,
      cacheSize: this.cache.size,
      rateLimitRecords: this.rateLimits.size,
      memoryUsage: {
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      },
      uptime: process.uptime()
    };
  }

  /**
   * Cleanup expired entries
   */
  cleanup() {
    const now = Date.now();

    // Clean expired cache
    for (const [key, value] of this.cache.entries()) {
      if (now > value.expiresAt) {
        this.cache.delete(key);
      }
    }

    // Clean expired rate limits
    for (const [key, value] of this.rateLimits.entries()) {
      if (now > value.resetAt) {
        this.rateLimits.delete(key);
      }
    }
  }

  /**
   * Get performance report
   */
  getReport() {
    const metrics = this.getMetrics();
    const errorRate = metrics.totalRequests > 0 
      ? ((metrics.totalErrors / metrics.totalRequests) * 100).toFixed(2)
      : 0;

    return {
      summary: {
        totalRequests: metrics.totalRequests,
        totalErrors: metrics.totalErrors,
        errorRate: `${errorRate}%`,
        averageResponseTime: `${metrics.averageResponseTime.toFixed(2)}ms`,
        uptime: `${Math.floor(metrics.uptime / 3600)}h ${Math.floor((metrics.uptime % 3600) / 60)}m`
      },
      cache: {
        size: metrics.cacheSize,
        status: metrics.cacheSize > 1000 ? 'warning' : 'ok'
      },
      memory: {
        heapUsed: `${metrics.memoryUsage.heapUsed}MB`,
        heapTotal: `${metrics.memoryUsage.heapTotal}MB`,
        peakMemory: `${Math.round(metrics.peakMemory / 1024 / 1024)}MB`
      },
      rateLimiting: {
        activeRecords: metrics.rateLimitRecords
      }
    };
  }
}

// Create singleton instance
const optimizer = new PerformanceOptimizer();

// Auto cleanup every 5 minutes
setInterval(() => {
  optimizer.cleanup();
}, 5 * 60 * 1000);

module.exports = optimizer;
