package com.infosys.cloud.system.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;
import org.hibernate.annotations.BatchSize;

/**
 * An authority (a security role) used by Spring Security.
 */
@Entity
@Table(name = "authority")
public class Authority implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull
    @Size(max = 50)
    @Id
    @Column(length = 50)
    private String name;

    @Size(max = 50)
    @Column(length = 50)
    private String description;

    @ManyToMany
    @JoinTable(
        name = "authority_menu",
        joinColumns = { @JoinColumn(name = "authority_name", referencedColumnName = "name") },
        inverseJoinColumns = { @JoinColumn(name = "menu_id", referencedColumnName = "id") }
    )
    @OrderBy("systemId, sort ")
    @BatchSize(size = 100)
    private Set<Menu> menus = new HashSet<>();

    @ManyToMany
    @JoinTable(
        name = "authority_permission",
        joinColumns = { @JoinColumn(name = "authority_name", referencedColumnName = "name") },
        inverseJoinColumns = { @JoinColumn(name = "permission_id", referencedColumnName = "id") }
    )
    @OrderBy("config DESC ")
    @BatchSize(size = 100)
    private Set<Permission> permissions = new HashSet<>();

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Set<Menu> getMenus() {
        return menus;
    }

    public void setMenus(Set<Menu> menus) {
        this.menus = menus;
    }

    public Set<Permission> getPermissions() {
        return permissions;
    }

    public void setPermissions(Set<Permission> permissions) {
        this.permissions = permissions;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Authority)) {
            return false;
        }
        return Objects.equals(name, ((Authority) o).name);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(name);
    }

    @Override
    public String toString() {
        return "Authority{" + "name='" + name + '\'' + "}";
    }
}
