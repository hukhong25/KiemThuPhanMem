package com.bookstore.book_sell_service.services;

import com.bookstore.book_sell_service.dto.request.AuthenticationRequest;
import com.bookstore.book_sell_service.dto.responses.AuthenticationResponse;
import com.bookstore.book_sell_service.exception.AppException;
import com.bookstore.book_sell_service.exception.ErrorCode;
import com.bookstore.book_sell_service.mapper.entity.KhachHang;
import com.bookstore.book_sell_service.mapper.entity.NhanVien;
import com.bookstore.book_sell_service.repositories.InvalidatedTokenRepository;
import com.bookstore.book_sell_service.repositories.KhachHangRepository;
import com.bookstore.book_sell_service.repositories.NhanVienRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Kiểm thử hộp trắng (White-box Testing) cho module Xác thực - AuthenticationService
 * Người thực hiện: Đào Văn Công - MSV: 2023601884 (Nhóm trưởng / QA Lead)
 * Các tiêu chí bao phủ: Statement Coverage (C0), Branch Coverage (C1), Basis Path Testing
 */
@ExtendWith(MockitoExtension.class)
public class AuthenticationServiceTest {

    @Mock
    KhachHangRepository khachHangRepository;

    @Mock
    NhanVienRepository nhanVienRepository;

    @Mock
    PasswordEncoder passwordEncoder;

    @Mock
    InvalidatedTokenRepository invalidatedTokenRepository;

    @InjectMocks
    AuthenticationService authenticationService;

    private static final String SIGNER_KEY = "1234567890123456789012345678901234567890123456789012345678901234";

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authenticationService, "SIGNER_KEY", SIGNER_KEY);
        ReflectionTestUtils.setField(authenticationService, "VALID_DURATION", 36000L);
    }

    @Test
    @DisplayName("WB_AUTH_01: Đăng nhập khi tài khoản không tồn tại ở cả KhachHang và NhanVien -> ném USER_NOT_EXISTED")
    void authenticate_UserNotExisted_ThrowsException() {
        // Given - Path 1: (1) -> (2) -> (3)
        AuthenticationRequest request = new AuthenticationRequest("unknown_user", "password123");
        when(khachHangRepository.findByUserName("unknown_user")).thenReturn(Optional.empty());
        when(nhanVienRepository.findByTenDangNhap("unknown_user")).thenReturn(Optional.empty());

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> authenticationService.authenticate(request));
        assertEquals(ErrorCode.USER_NOT_EXISTED, exception.getErrorCode());
        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    @DisplayName("WB_AUTH_02: Tài khoản Khách hàng tồn tại nhưng mật khẩu không khớp -> ném UNAUTHENTICATED")
    void authenticate_WrongPassword_ThrowsException() {
        // Given - Path 2: (1) -> (4) -> (5) -> (6)
        KhachHang khachHang = KhachHang.builder()
                .userName("khachhang1")
                .matKhau("hashed_secret")
                .roles(Set.of("USER"))
                .build();
        AuthenticationRequest request = new AuthenticationRequest("khachhang1", "wrong_password");

        when(khachHangRepository.findByUserName("khachhang1")).thenReturn(Optional.of(khachHang));
        when(passwordEncoder.matches("wrong_password", "hashed_secret")).thenReturn(false);

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> authenticationService.authenticate(request));
        assertEquals(ErrorCode.UNAUTHENTICATED, exception.getErrorCode());
    }

    @Test
    @DisplayName("WB_AUTH_03: Khách hàng đăng nhập thành công với mật khẩu chính xác -> sinh JWT Token")
    void authenticate_KhachHangSuccess_ReturnsToken() {
        // Given - Path 3: (1) -> (4) -> (5) -> (7) -> (8)
        KhachHang khachHang = KhachHang.builder()
                .userName("khachhang1")
                .matKhau("hashed_secret")
                .roles(Set.of("USER"))
                .build();
        AuthenticationRequest request = new AuthenticationRequest("khachhang1", "correct_pass");

        when(khachHangRepository.findByUserName("khachhang1")).thenReturn(Optional.of(khachHang));
        when(passwordEncoder.matches("correct_pass", "hashed_secret")).thenReturn(true);

        // When
        AuthenticationResponse response = authenticationService.authenticate(request);

        // Then
        assertNotNull(response);
        assertTrue(response.isAuthenticated());
        assertNotNull(response.getToken());
        assertTrue(response.getRoles().contains("USER"));
    }

    @Test
    @DisplayName("WB_AUTH_04: Nhân viên đăng nhập thành công sau khi tìm thấy ở NhanVienRepository -> sinh JWT Token")
    void authenticate_NhanVienSuccess_ReturnsToken() {
        // Given - Path 4: (1) -> (2) -> (4) -> (5) -> (7) -> (8)
        NhanVien nhanVien = NhanVien.builder()
                .tenDangNhap("nhanvien1")
                .matKhau("hashed_secret_staff")
                .roles(Set.of("STAFF"))
                .build();
        AuthenticationRequest request = new AuthenticationRequest("nhanvien1", "staff_pass");

        when(khachHangRepository.findByUserName("nhanvien1")).thenReturn(Optional.empty());
        when(nhanVienRepository.findByTenDangNhap("nhanvien1")).thenReturn(Optional.of(nhanVien));
        when(passwordEncoder.matches("staff_pass", "hashed_secret_staff")).thenReturn(true);

        // When
        AuthenticationResponse response = authenticationService.authenticate(request);

        // Then
        assertNotNull(response);
        assertTrue(response.isAuthenticated());
        assertNotNull(response.getToken());
        assertTrue(response.getRoles().contains("STAFF"));
    }
}
