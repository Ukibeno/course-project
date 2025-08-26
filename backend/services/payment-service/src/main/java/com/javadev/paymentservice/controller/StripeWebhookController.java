//package com.javadev.paymentservice.controller;
//
//
//import com.javadev.paymentservice.service.PaymentService;
//import com.stripe.exception.SignatureVerificationException;
//import com.stripe.exception.StripeException;
//import com.stripe.model.Event;
//import com.stripe.model.PaymentIntent;
//import com.stripe.model.checkout.Session;
//import com.stripe.net.Webhook;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequestMapping("/api/v1/webhooks/stripe")
//@RequiredArgsConstructor
//@Slf4j
//public class StripeWebhookController {
//
//    private final PaymentService paymentService;
//
//    @Value("${stripe.webhook.secret}")
//    private String webhookSecret;
//
//    @PostMapping
//    public ResponseEntity<String> handleStripeEvent(@RequestBody String payload, @RequestHeader("Stripe-Signature") String sigHeader) {
//        Event event;
//        try {
//            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
//        } catch (Exception e) {
//            log.error("Stripe webhook error: {}", e.getMessage());
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Webhook error");
//        }
//
//        // CORRECTED: Listen for the Checkout Session event
//        if ("checkout.session.completed".equals(event.getType())) {
//            Session session = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
//            if (session != null) {
//                // We need to retrieve the full Payment Intent object from the session ID
//                // to get all the details Stripe provides.
//                try {
//                    PaymentIntent paymentIntent = PaymentIntent.retrieve(session.getPaymentIntent());
//                    log.info("Received Stripe event: {} for PaymentIntent ID: {}", event.getType(), paymentIntent.getId());
//                    paymentService.handleStripeWebhook(paymentIntent);
//                } catch (StripeException e) {
//                    log.error("Error retrieving PaymentIntent from session: {}", e.getMessage());
//                }
//            }
//        } else {
//            log.warn("Unhandled Stripe event type: {}", event.getType());
//        }
//
//        return ResponseEntity.ok("Received");
//    }
//}
