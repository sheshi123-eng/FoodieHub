
import { useContext } from "react";
import { OrderContext } from "./orderContext.js";

export function useOrders() {
  return useContext(OrderContext);
}
