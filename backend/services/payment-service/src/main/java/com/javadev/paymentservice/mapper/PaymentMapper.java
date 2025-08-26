package com.javadev.paymentservice.mapper;

import com.javadev.paymentservice.dto.response.PaymentResponseDto;
import com.javadev.paymentservice.model.Payment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PaymentMapper {
    @Mapping(target = "user", ignore = true)
    @Mapping(source = "paymentId", target = "paymentId")
    @Mapping(source = "amount", target = "amount")
    @Mapping(source = "currency", target = "currency")
    @Mapping(source = "status", target = "status")
    @Mapping(source = "paidAt", target = "paidAt")
    @Mapping(source = "academicLevel", target = "academicLevel")
    @Mapping(source = "semester", target = "semester")
    PaymentResponseDto toDto(Payment payment);
}
