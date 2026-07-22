/**
 * Hook to merge real API data with dummy data
 * Always displays dummy data alongside real data for development
 */

import { useMemo } from "react";
import {
  mergeDummyUsers,
  mergeDummyProviders,
  mergeDummyServices,
  mergeDummyBookings,
  mergeDummyPayments,
  dummyUsers,
  dummyProviders,
  dummyServices,
  dummyBookings,
  dummyPayments,
} from "../utils/dummyData";

/**
 * Hook to merge API data with dummy data
 * @param {Array} realData - Real data from API
 * @param {String} type - Type of data: 'users', 'providers', 'services', 'bookings', 'payments'
 * @returns {Array} Merged array with real + dummy data
 */
export const useDummyData = (realData = [], type = "users") => {
  return useMemo(() => {
    if (!Array.isArray(realData)) {
      realData = [];
    }

    switch (type) {
      case "users":
        return mergeDummyUsers(realData);
      case "providers":
        return mergeDummyProviders(realData);
      case "services":
        return mergeDummyServices(realData);
      case "bookings":
        return mergeDummyBookings(realData);
      case "payments":
        return mergeDummyPayments(realData);
      default:
        return [...realData];
    }
  }, [realData, type]);
};

/**
 * Hook to get only dummy data for a specific type
 * @param {String} type - Type of data: 'users', 'providers', 'services', 'bookings', 'payments'
 * @returns {Array} Only dummy data for the specified type
 */
export const useDummyDataOnly = (type = "users") => {
  return useMemo(() => {
    switch (type) {
      case "users":
        return dummyUsers;
      case "providers":
        return dummyProviders;
      case "services":
        return dummyServices;
      case "bookings":
        return dummyBookings;
      case "payments":
        return dummyPayments;
      default:
        return [];
    }
  }, [type]);
};

/**
 * Hook to identify which items are dummy data
 * @param {Array} mergedData - Array containing both real and dummy data
 * @returns {Function} Function to check if an item is dummy data
 */
export const useIsDummyData = (mergedData = []) => {
  return useMemo(() => {
    const dummyIds = new Set([
      ...dummyUsers.map((u) => u._id),
      ...dummyProviders.map((p) => p._id),
      ...dummyServices.map((s) => s._id),
      ...dummyBookings.map((b) => b._id),
      ...dummyPayments.map((p) => p._id),
    ]);

    return (item) => {
      if (!item || !item._id) return false;
      return dummyIds.has(item._id);
    };
  }, []);
};

/**
 * Hook to separate real and dummy data
 * @param {Array} mergedData - Array containing both real and dummy data
 * @param {String} type - Type of data
 * @returns {Object} Object with real and dummy arrays
 */
export const useSeparateDummyData = (mergedData = [], type = "users") => {
  const isDummy = useIsDummyData();

  return useMemo(() => {
    const real = [];
    const dummy = [];

    mergedData.forEach((item) => {
      if (isDummy(item)) {
        dummy.push(item);
      } else {
        real.push(item);
      }
    });

    return { real, dummy };
  }, [mergedData, isDummy]);
};

/**
 * Hook to add visual indicator for dummy data
 * @param {Array} mergedData - Array containing both real and dummy data
 * @returns {Array} Data with isDummy flag on each item
 */
export const useDataWithIndicator = (mergedData = []) => {
  const isDummy = useIsDummyData();

  return useMemo(() => {
    return mergedData.map((item) => ({
      ...item,
      isDummy: isDummy(item),
    }));
  }, [mergedData, isDummy]);
};

/**
 * Hook to filter data excluding dummy data
 * @param {Array} mergedData - Array containing both real and dummy data
 * @returns {Array} Only real data items
 */
export const useRealDataOnly = (mergedData = []) => {
  const isDummy = useIsDummyData();

  return useMemo(() => {
    return mergedData.filter((item) => !isDummy(item));
  }, [mergedData, isDummy]);
};

/**
 * Hook to get stats about real vs dummy data
 * @param {Array} mergedData - Array containing both real and dummy data
 * @returns {Object} Stats with counts and percentages
 */
export const useDataStats = (mergedData = []) => {
  const isDummy = useIsDummyData();

  return useMemo(() => {
    let realCount = 0;
    let dummyCount = 0;

    mergedData.forEach((item) => {
      if (isDummy(item)) {
        dummyCount++;
      } else {
        realCount++;
      }
    });

    const total = realCount + dummyCount;
    const realPercentage = total > 0 ? ((realCount / total) * 100).toFixed(1) : 0;
    const dummyPercentage = total > 0 ? ((dummyCount / total) * 100).toFixed(1) : 0;

    return {
      realCount,
      dummyCount,
      total,
      realPercentage: parseFloat(realPercentage),
      dummyPercentage: parseFloat(dummyPercentage),
    };
  }, [mergedData, isDummy]);
};
