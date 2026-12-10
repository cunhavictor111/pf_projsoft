package br.insper.api.eventos.dto;
import br.insper.api.eventos.Evento;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

public record EventoResponseDTO(Long id, String titulo, String descricao, String criadoPor,
                                LocalDateTime dataEvento, String local, String emailOrganizador) {
    @JsonProperty("nome")
    public String nome() {
        return titulo;
    }

    public static EventoResponseDTO from(Evento evento) {
        return new EventoResponseDTO(evento.getId(), evento.getTitulo(), evento.getDescricao(), evento.getCriadoPor(),
            evento.getDataEvento(), evento.getLocal(), evento.getEmailOrganizador());
    }
}
