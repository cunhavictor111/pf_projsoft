package br.insper.api.eventos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EventoUpdateDTO(
    @NotBlank @Size(max = 120) String titulo,
    @Size(max = 1000) String descricao
) {}
