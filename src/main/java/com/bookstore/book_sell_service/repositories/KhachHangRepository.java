package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.KhachHang;

import java.util.Optional;

@Repository
public interface KhachHangRepository extends JpaRepository<KhachHang,String> {
    public Optional<KhachHang> findByUserName(String userName);
}
