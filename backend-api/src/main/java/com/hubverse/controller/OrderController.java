package com.hubverse.controller;

import com.hubverse.entity.Order;
import com.hubverse.entity.OrderItem;
import com.hubverse.repository.OrderItemRepository;
import com.hubverse.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @PostMapping("/orders")
    public ResponseEntity<?> placeOrder(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        Long addressId = Long.valueOf(request.get("addressId").toString());
        String slot = request.get("deliverySlot").toString();
        BigDecimal total = new BigDecimal(request.get("totalAmount").toString());
        String method = request.get("paymentMethod").toString();

        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Order order = Order.builder()
                .id(orderId)
                .userId(userId)
                .addressId(addressId)
                .deliverySlot(slot)
                .totalAmount(total)
                .paymentMethod(method)
                .paymentStatus("PENDING")
                .orderStatus("PLACED")
                .razorpayOrderId("order_" + UUID.randomUUID().toString().substring(0, 14))
                .build();

        orderRepository.save(order);

        // Parse items and save in order_items
        List<Map<String, Object>> items = (List<Map<String, Object>>) request.get("items");
        for (Map<String, Object> itemMap : items) {
            OrderItem item = OrderItem.builder()
                    .orderId(orderId)
                    .productId(itemMap.get("productId").toString())
                    .quantity(Integer.valueOf(itemMap.get("quantity").toString()))
                    .price(new BigDecimal(itemMap.get("price").toString()))
                    .build();
            orderItemRepository.save(item);
        }

        return ResponseEntity.ok(order);
    }

    @PostMapping("/orders/verify-payment")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> payload) {
        String orderId = payload.get("orderId");
        String razorpayPaymentId = payload.get("razorpayPaymentId");
        String razorpaySignature = payload.get("razorpaySignature");

        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = orderOpt.get();
        // Simulating Razorpay signature validation signature checking
        order.setRazorpayPaymentId(razorpayPaymentId);
        order.setRazorpaySignature(razorpaySignature);
        order.setPaymentStatus("PAID");
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "status", "CONFIRMED",
            "message", "Payment verified and order confirmed successfully"
        ));
    }

    @GetMapping("/orders/customer/{userId}")
    public List<Order> getCustomerOrders(@PathVariable Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @PatchMapping("/admin/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateOrderStatus(@PathVariable String id, @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = orderOpt.get();
        order.setOrderStatus(status);
        orderRepository.save(order);

        return ResponseEntity.ok(order);
    }
}
