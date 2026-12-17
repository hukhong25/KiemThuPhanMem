package com.bookstore.book_sell_service.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookstore.book_sell_service.mapper.entity.PhuongThucThanhToan;

@Repository
public interface PTTTRepository extends JpaRepository<PhuongThucThanhToan,Long> {

}
