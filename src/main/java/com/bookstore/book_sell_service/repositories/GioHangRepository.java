package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.DonHang;
import com.bookstore.book_sell_service.mapper.entity.GioHang;
import com.bookstore.book_sell_service.mapper.entity.KhachHang;

import java.util.Optional;

@Repository
public interface GioHangRepository extends JpaRepository<GioHang,Long> {
    Optional<GioHang> findByKhachHang_maKH(Optional<KhachHang> khachHang);
    Optional<GioHang> findByKhachHang_UserName (String userName);

    void deleteByKhachHang(KhachHang khachHang);

    void deleteByMaGioHang(Long maGioHang);
}
