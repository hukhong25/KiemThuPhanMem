package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.NhanVien;

import java.util.Optional;

@Repository
public interface NhanVienRepository extends JpaRepository<NhanVien,Long> {
    boolean existsByTenDangNhap(String tenDangNhap);
    Optional<NhanVien> findByTenDangNhap(String tenDangNhap);

}
