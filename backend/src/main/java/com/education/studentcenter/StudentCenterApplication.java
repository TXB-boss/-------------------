package com.education.studentcenter;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration;
import org.springframework.boot.autoconfigure.data.redis.RedisRepositoriesAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.education.studentcenter.entity.StudentUser;
import com.education.studentcenter.mapper.StudentUserMapper;

@SpringBootApplication(exclude = {
    RedisAutoConfiguration.class,
    RedisRepositoriesAutoConfiguration.class,
    UserDetailsServiceAutoConfiguration.class,
    SecurityAutoConfiguration.class  // 彻底禁用 Spring Security！！
})
@MapperScan("com.education.studentcenter.mapper")
public class StudentCenterApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudentCenterApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(StudentUserMapper userMapper) {
        return args -> {
            // 检查是否有用户，不自动创建任何用户，用户应该通过SQL脚本创建
            Long count = userMapper.selectCount(null);
            
            if (count == null || count == 0) {
                System.out.println("===== 数据库中没有用户 =====");
                System.out.println("请执行 database/full_test_data.sql 来初始化数据");
            } else {
                System.out.println("===== 数据库中已有 " + count + " 个用户 =====");
            }
        };
    }
}
