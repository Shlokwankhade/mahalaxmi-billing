import { useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

let supabaseClient = null;

function getSupabase() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      import.meta.env.VITE_SUPABASE_URL || "https://nsktbnwevnzyksvwzpix.supabase.co",
      import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5za3Ribndldm56eWtzdnd6cGl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1NzA2NjAsImV4cCI6MjA5MzE0NjY2MH0.8CUmknT0UFW2QjH_2CxVrx--Iyr1ET4rX9iVf2Rs8qg"
    );
  }
  return supabaseClient;
}

export function useRealtimeOrders(onNewOrder) {
  useEffect(() => {
    const sb = getSupabase();
    const channel = sb
      .channel("order_requests_changes")
      .on("postgres_changes", { event:"INSERT", schema:"public", table:"order_requests" },
        (payload) => { onNewOrder(payload.new); })
      .subscribe();
    return () => sb.removeChannel(channel);
  }, []);
}

export function useRealtimeOrderStatus(customerId, onStatusChange) {
  useEffect(() => {
    if (!customerId) return;
    const sb = getSupabase();
    const channel = sb
      .channel("order_status_" + customerId)
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "order_requests",
        filter: `customer_id=eq.${customerId}`
      }, (payload) => { onStatusChange(payload.new); })
      .subscribe();
    return () => sb.removeChannel(channel);
  }, [customerId]);
}

export function useRealtimeStock(onStockChange) {
  useEffect(() => {
    const sb = getSupabase();
    const channel = sb
      .channel("products_stock")
      .on("postgres_changes", { event:"UPDATE", schema:"public", table:"products" },
        (payload) => { onStockChange(payload.new); })
      .subscribe();
    return () => sb.removeChannel(channel);
  }, []);
}