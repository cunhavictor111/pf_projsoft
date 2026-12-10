package br.insper.api.eventos.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record EventoRequestDTO(
    @NotBlank @Size(max = 120) String titulo,
    @Size(max = 1000) String descricao,
    String criadoPor,
    LocalDateTime dataEvento,
    String local
) {}
