package br.insper.api.eventos;
import br.insper.api.eventos.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping({"/evento", "/eventos"})
public class EventoController {
    private final EventoService service;
    public EventoController(EventoService service) { this.service = service; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EventoResponseDTO create(@Valid @RequestBody EventoRequestDTO dto, @AuthenticationPrincipal Jwt jwt) {
        return EventoResponseDTO.from(service.create(dto, jwt.getSubject()));
    }
    @GetMapping
    public List<EventoResponseDTO> list() {
        return service.list().stream().map(EventoResponseDTO::from).toList();
    }
    @GetMapping("/{id}")
    public EventoResponseDTO find(@PathVariable Long id) {
        return EventoResponseDTO.from(service.find(id));
    }
    @PutMapping("/{id}")
    public EventoResponseDTO update(@PathVariable Long id, @Valid @RequestBody EventoUpdateDTO dto, @AuthenticationPrincipal Jwt jwt) {
        return EventoResponseDTO.from(service.update(id, dto, jwt.getSubject()));
    }
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteByQuery(@RequestParam Long id) { service.delete(id); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
