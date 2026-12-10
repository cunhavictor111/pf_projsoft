package br.insper.api.exception;
import java.time.Instant;
public record ErrorResponseDTO(Instant timestamp, int status, String error, String message, String path) {}
