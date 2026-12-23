//! Files from the project's repository, any https address, or a folder standing in for one.

use crate::error::{Error, Result};
use std::path::Path;
use std::sync::LazyLock;
use std::time::Duration;

/// Where designs and blocks come from: `designs/<name>/DESIGN.md` and `blocks/<name>/`.
const HOME: &str = "https://raw.githubusercontent.com/poyrazavsever/copy-any-ui/main";

/// Nothing this program downloads comes near this size.
const MAX_BYTES: u64 = 50 * 1024 * 1024;

static AGENT: LazyLock<ureq::Agent> = LazyLock::new(|| {
    let tls = ureq::tls::TlsConfig::builder();
    #[cfg(any(windows, target_os = "macos"))]
    let tls =
        tls.provider(ureq::tls::TlsProvider::NativeTls).root_certs(ureq::tls::RootCerts::PlatformVerifier);
    ureq::Agent::config_builder()
        .tls_config(tls.build())
        .timeout_global(Some(Duration::from_secs(30)))
        .http_status_as_error(false)
        .user_agent(concat!("copy-any-ui/", env!("CARGO_PKG_VERSION")))
        .build()
        .into()
});

/// `COPY_ANY_UI_HOME` points to another copy of the repository: an address or a folder.
pub fn home() -> String {
    let home = std::env::var("COPY_ANY_UI_HOME").unwrap_or_else(|_| HOME.into());
    home.trim_end_matches(['/', '\\']).to_string()
}

pub struct Response {
    pub status: u16,
    pub body: Vec<u8>,
}

/// Fetch an address, or read the file when it is a path.
pub fn get(address: &str) -> Result<Response> {
    if !address.starts_with("https://") && !address.starts_with("http://") {
        let path = Path::new(address);
        if !path.is_file() {
            return Ok(Response { status: 404, body: Vec::new() });
        }
        let body = std::fs::read(path).map_err(|e| Error::file("read", path, e))?;
        return Ok(Response { status: 200, body });
    }
    let unreachable = |_| Error::new(format!("Couldn't reach {}. Check your connection.", host(address)));
    let mut response = AGENT.get(address).call().map_err(unreachable)?;
    let status = response.status().as_u16();
    let body = response.body_mut().with_config().limit(MAX_BYTES).read_to_vec().map_err(unreachable)?;
    Ok(Response { status, body })
}

fn host(address: &str) -> &str {
    address.split('/').nth(2).unwrap_or(address)
}
