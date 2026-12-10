use std::fs::{self, File, OpenOptions};
use std::io;
use std::os::unix::fs::{FileTypeExt, OpenOptionsExt, PermissionsExt};
use std::path::{Path, PathBuf};

use tokio::net::{UnixListener, UnixStream};

pub(super) struct PrivateSocket {
    pub listener: UnixListener,
    path: PathBuf,
    _lock: File,
}

impl PrivateSocket {
    pub async fn bind(path: &Path) -> io::Result<Self> {
        let directory = path
            .parent()
            .filter(|_| path.is_absolute())
            .ok_or_else(|| io::Error::other("el socket requiere una ruta absoluta"))?;
        let metadata = fs::symlink_metadata(directory)?;
        if !metadata.is_dir() || metadata.permissions().mode() & 0o022 != 0 {
            return Err(io::Error::other(
                "el directorio del socket debe ser privado del runner",
            ));
        }
        let lock_path = directory.join("rustor-runner.lock");
        let lock = OpenOptions::new()
            .write(true)
            .create(true)
            .truncate(false)
            .mode(0o600)
            .open(lock_path)?;
        lock.try_lock().map_err(io::Error::other)?;
        match fs::symlink_metadata(path) {
            Ok(metadata) if metadata.file_type().is_socket() => {
                match tokio::time::timeout(
                    rustor_contracts::limits::QUEUE_WAIT,
                    UnixStream::connect(path),
                )
                .await
                {
                    Ok(Err(error)) if error.kind() == io::ErrorKind::ConnectionRefused => {
                        fs::remove_file(path)?
                    }
                    _ => {
                        return Err(io::Error::new(
                            io::ErrorKind::AddrInUse,
                            "la ruta del socket está ocupada",
                        ))
                    }
                }
            }
            Ok(_) => {
                return Err(io::Error::new(
                    io::ErrorKind::AlreadyExists,
                    "la ruta del socket está ocupada",
                ))
            }
            Err(error) if error.kind() == io::ErrorKind::NotFound => {}
            Err(error) => return Err(error),
        }
        let listener = UnixListener::bind(path)?;
        let socket = Self {
            listener,
            path: path.to_path_buf(),
            _lock: lock,
        };
        fs::set_permissions(path, fs::Permissions::from_mode(0o660))?;
        Ok(socket)
    }
}

impl Drop for PrivateSocket {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.path);
    }
}
