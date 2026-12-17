package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.Tinh;

import java.util.Optional;
@Repository
public interface TinhRepository extends JpaRepository<Tinh,Long> {
    Optional<Tinh> findByTenTinh(String tenTinh);
}
