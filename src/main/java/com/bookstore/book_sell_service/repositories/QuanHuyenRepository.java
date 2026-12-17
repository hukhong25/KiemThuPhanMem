package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.QuanHuyen;

import java.util.Optional;
@Repository
public interface QuanHuyenRepository extends JpaRepository<QuanHuyen,Long> {
    Optional<QuanHuyen> findByTenQuanHuyen(String tenQuanHuyen);
}
