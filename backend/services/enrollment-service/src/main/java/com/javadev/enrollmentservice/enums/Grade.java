package com.javadev.enrollmentservice.enums;

public enum Grade {
    A, B, C, D, E, F;

    public boolean isFailingGrade() {
        return this == F;
    }
    public boolean isPassingGrade() {
        return this != F;
    }
}