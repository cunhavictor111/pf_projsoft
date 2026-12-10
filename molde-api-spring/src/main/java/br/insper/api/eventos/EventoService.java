package br.insper.api.eventos;
import br.insper.api.eventos.dto.EventoRequestDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class EventoService {
    private final EventoRepository repository;
    public EventoService(EventoRepository repository) { this.repository = repository; }

    public Evento create(EventoRequestDTO dto, String usuario) {
        return repository.save(new Evento(dto.titulo(), dto.descricao(), usuario, dto.dataEvento(),dto.local()));
    }
    public List<Evento> list() { return repository.findAll(); }
    public Evento find(Long id) {
        return repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Recurso não encontrado"));
    }
    @Transactional
    public Evento update(Long id, EventoRequestDTO dto, String usuario) {
        Evento evento = find(id);
        if (!evento.getCriadoPor().equals(usuario)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente o criador pode editar");
        }
        evento.atualizar(dto.titulo(), dto.descricao());
        return repository.save(evento);
    }
    @Transactional
    public void delete(Long id) { repository.delete(find(id)); }
}
