use crate::lint::Finding;

pub type Result<T> = std::result::Result<T, Error>;

/// Something the user can fix. The message says what to do next.
#[derive(Debug)]
pub enum Error {
    Message(String),
    /// The design has errors that would make the applied theme wrong.
    InvalidDesign {
        name: String,
        findings: Vec<Finding>,
    },
}

impl Error {
    pub fn new(message: impl Into<String>) -> Self {
        Self::Message(message.into())
    }

    /// A file that couldn't be read or written.
    pub(crate) fn file(what: &str, path: &std::path::Path, cause: std::io::Error) -> Self {
        Self::Message(format!("Couldn't {what} {}: {cause}", path.display()))
    }
}

impl std::fmt::Display for Error {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Message(message) => f.write_str(message),
            Self::InvalidDesign { name, .. } => write!(f, "{name} can't be applied yet."),
        }
    }
}

impl std::error::Error for Error {}
