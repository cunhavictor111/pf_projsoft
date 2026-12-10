package br.insper.api.eventos;
import br.insper.api.eventos.dto.EventoRequestDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventoServiceTest {
    @Mock
    EventoRepository repository;
    @InjectMocks
    EventoService service;
    @Test void createUsesAuthenticatedUser() {
        when(repository.save(any(Evento.class))).thenAnswer(i -> i.getArgument(0));
        var r = service.create(new EventoRequestDTO("Exemplo", "Descrição", "auth0|123", LocalDateTime.now(), "Aqui"),"auth0|123");
        assertEquals("auth0|123", r.getCriadoPor());
        assertEquals("Exemplo", r.getTitulo());
    }
    @Test void findMissingReturns404() {
        when(repository.findById(1L)).thenReturn(Optional.empty());
        var ex = assertThrows(ResponseStatusException.class, () -> service.find(1L));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }
    @Test void updateByOtherUserReturns403() {
        when(repository.findById(1L)).thenReturn(Optional.of(new Evento("A", "B", "dono", LocalDateTime.now(), "local")));
        var ex = assertThrows(ResponseStatusException.class, () -> service.update(1L, new EventoRequestDTO("C", "D", "dona", LocalDateTime.MAX, "outro local"), "outro"));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(repository, never()).save(any());
    }
    @Test void deleteExistingResource() {
        var r = new Evento("A", "B", "dono", LocalDateTime.now(), "local");
        when(repository.findById(1L)).thenReturn(Optional.of(r));
        service.delete(1L);
        verify(repository).delete(r);
    }
}
