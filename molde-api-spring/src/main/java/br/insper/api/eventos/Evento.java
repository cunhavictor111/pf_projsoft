package br.insper.api.eventos;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "eventos")
public class Evento {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String titulo;
    @Column(length = 1000)
    private String descricao;
    @Column(nullable = false, updatable = false)
    private String criadoPor;
    @Column(nullable = false, updatable = true)
    private LocalDateTime dataEvento;
    @Column(nullable = false, updatable = true)
    private String local;
    @Column(length = 254)
    private String emailOrganizador;

    protected Evento() {} // JPA
    public Evento(String titulo, String descricao, String criadoPor, LocalDateTime dataEvento, String local, String emailOrganizador) {
        atualizar(titulo, descricao);
        this.criadoPor = criadoPor;
        this.dataEvento = dataEvento;
        this.local = local;
        this.emailOrganizador = emailOrganizador;
    }
    public void atualizar(String nome, String descricao) {
        this.titulo = nome;
        this.descricao = descricao;
    }
    public Long getId() { return id; }
    public String getDescricao() { return descricao; }
    public String getCriadoPor() { return criadoPor; }

    public String getTitulo() {
        return titulo;
    }

    public LocalDateTime getDataEvento() {
        return dataEvento;
    }

    public String getLocal() {
        return local;
    }

    public String getEmailOrganizador() {
        return emailOrganizador;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public void setDataEvento(LocalDateTime dataEvento) {
        this.dataEvento = dataEvento;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public void setLocal(String local) {
        this.local = local;
    }
}
