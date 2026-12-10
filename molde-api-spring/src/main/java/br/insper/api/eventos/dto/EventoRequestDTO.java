package br.insper.api.eventos.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record EventoRequestDTO(
    @NotBlank @Size(max = 120) String titulo,
    @NotBlank @Size(max = 1000) String descricao,
    @NotNull LocalDateTime dataEvento,
    @NotBlank @Size(max = 255) String local,
    @NotBlank @Email @Size(max = 254) String emailOrganizador
) {}
