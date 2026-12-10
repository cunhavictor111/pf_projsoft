package br.insper.api.eventos.dto;
import br.insper.api.eventos.Evento;
import java.time.Instant;
import java.time.LocalDateTime;

public record EventoResponseDTO(Long id, String nome, String descricao, String criadoPor, LocalDateTime dataEvento, String local) {
    public static EventoResponseDTO from(Evento r) {
        return new EventoResponseDTO(r.getId(), r.getTitulo(), r.getDescricao(), r.getCriadoPor(), r.getDataEvento(), r.getLocal());
    }
}
