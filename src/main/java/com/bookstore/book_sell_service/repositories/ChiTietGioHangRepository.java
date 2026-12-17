package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.ChiTietGioHang;
import com.bookstore.book_sell_service.mapper.entity.ChiTietGioHangId;
import com.bookstore.book_sell_service.mapper.entity.GioHang;
import com.bookstore.book_sell_service.mapper.entity.Sach;

import java.util.List;
import java.util.Optional;
@Repository
public interface ChiTietGioHangRepository extends JpaRepository<ChiTietGioHang, ChiTietGioHangId> {
    Optional<ChiTietGioHang> findByGioHangAndSach(GioHang gioHang, Sach sach);

    void deleteByGioHangAndSach(GioHang gioHang, Sach sach);


    void deleteByGioHang(GioHang gioHang);

    void deleteByGioHang_MaGioHang(Long maGioHang);

    List<ChiTietGioHang> findAllByGioHang(GioHang gioHang);

}